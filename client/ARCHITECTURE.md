# Client Architecture

A high-level orientation to how this client app is put together — file structure, data flow, routing, SSR, and the key decisions behind them. For step-by-step usage of the loader and form helpers, see [`router-migration-guides/backend_data_patterns.md`](./router-migration-guides/backend_data_patterns.md).

---

## 1. What "framework mode" means here

React Router v7 in framework mode gives us three things that, together, replace the old Redux + container/HOC stack:

1. **File-based routing** — routes are discovered from `app/routes/` rather than declared in a giant config.
2. **Loaders and actions** — data fetching and mutations live next to the route, run on both server and client, and have a built-in revalidation model.
3. **Middleware** — server code that runs once per request, before any loader, and stashes shared data on a context object.

The migration is complete — every route lives under `app/routes/` and follows the patterns in this guide. The deep-dive guides in `router-migration-guides/` are kept as historical reference and per-section playbooks.

### Active reference

[`backend_data_patterns.md`](./router-migration-guides/backend_data_patterns.md) — in-depth notes on using the loader and form helpers (`loadEntity`, `loadList`, `loadParallelLists`, `authorize`, `formAction`, `intentAction`) along with the drawer, bulk-action, confirmation, and delete patterns. The detailed companion to this guide.

### Historical (migration plans & logs)

The rest of `router-migration-guides/` is kept for reference but describes work that is already done. Useful for understanding *why* a piece of the codebase looks the way it does, not for ongoing development.

| Guide | What's in it |
|---|---|
| [`to_v7_framework-mode.md`](./router-migration-guides/to_v7_framework-mode.md) | POC results and the v7 framework-mode migration log. |
| [`router-loaders-migration.plan.md`](./router-migration-guides/router-loaders-migration.plan.md) | The plan for replacing `useFetch` callsites with loaders. |
| [`reader_migration.md`](./router-migration-guides/reader_migration.md), [`reader.md`](./router-migration-guides/reader.md) | Reader-section migration plan and component assessment. |
| [`frontend_cleanup.md`](./router-migration-guides/frontend_cleanup.md) | Post-migration cleanup checklist for the public frontend. |
| [`post-rebase-integration-plan.md`](./router-migration-guides/post-rebase-integration-plan.md) | Reconciling the migration branch with upstream after the rebase: search on loaders, user groups, OAuth, LTI. |

---

## 2. Architecture at a glance

```
Request
  ↓
bootstrapMiddleware (server only)        ← reads auth cookie, fetches settings/user/pages/groups
  ↓
routerContext (per-request data bag)
  ↓
Loader / Action                          ← reads context.get(routerContext), calls queryApi
  ↓
Component                                ← receives loaderData prop, or useOutletContext()
  ↓
Mutation                                 ← route action (<Form>, FormContainer, or useActionSubmit)
  ↓
Revalidation                             ← React Router reruns the page's loaders
```

Four layers, each with a single responsibility:

- **Middleware** sets up per-request state. Only place that touches cookies directly.
- **Loaders/actions** are the data layer. They never render and never read URL state directly — `parseListParams` does that.
- **Components** consume `loaderData` or outlet context. They don't fetch their own primary data.
- **Mutations** always go through a route `action`, submitted with a form or a fetcher. React Router reruns the page's loaders after every action, so nothing calls `refresh()` or `revalidate()` after a write.
- **On-demand data** that can't belong to a URL (a modal's list, a drawer's "load more") comes from a resource route under `routes/data/`, loaded with a fetcher.

Components never call the API themselves to read or write. See [§6](#6-forms--mutations) for worked examples of a read, a write and an on-demand load.

The big shift from the old codebase: there is no global store. Per-request data lives on `routerContext`; per-route data lives in the loader's return value; UI state lives in components or context providers.

---

## 3. File structure & `recursiveFlatRoutes`

### Layout of `app/routes/`

```
app/routes/
├── $.jsx                    # catch-all 404
├── _frontend/               # public pages (SSR-first, SEO-relevant)
├── backend/                 # admin (auth-gated, server-only loaders)
├── read/$textId/            # reader (one text per URL, custom state model)
├── lti/deep_linking/        # LTI deep-linking picker (LMS-embedded mini-app)
├── actions/                 # shared action endpoints (no UI), e.g. /actions/comments
└── data/                    # resource routes for on-demand reads (no UI), e.g. /data/search
```

Inside each section, the conventions are:

- `_layout.jsx` — wraps a directory's children in a layout route. Used for entity fetch + auth + shared chrome.
- `_index.jsx` — index route for that directory.
- `$id.jsx` / `$slug.jsx` — URL params.
- Folders prefixed with `_` (e.g. `_editor/`) are organizational — they group files without creating a layout route.
- `ErrorBoundary.jsx`, `styles.js`, `filters.js` are co-located with route files but excluded from route resolution (see `app/routes.js`).

### Why a custom route resolver

React Router's built-in flat-routes convention only globs the **top level** of `app/routes/`. We needed nested organizational folders — e.g. `backend/projects/$id/_editor/exports/` — without forcing every directory to become a layout. The custom resolver at [`app/lib/react-router/recursiveFlatRoutes.js`](./app/lib/react-router/recursiveFlatRoutes.js) walks the tree recursively, distinguishes layout files (`_layout.jsx`) from sibling route files, and emits a flat list of route configs.

It's wired up in [`app/routes.js`](./app/routes.js):

```js
import { recursiveFlatRoutes } from "./lib/react-router/recursiveFlatRoutes";

export default [
  ...(await recursiveFlatRoutes({
    rootDirectory: "routes",
    ignoredRouteFiles: ["**/styles.js", "**/ErrorBoundary.jsx", "**/filters.js"]
  }))
];
```

### Gotchas

- An organizational folder (no `_layout.jsx`) is **transparent** — it doesn't add a layout to the route tree, just groups files. Only `_layout.jsx` creates nesting.
- `ignoredRouteFiles` patterns are evaluated against paths relative to `appDirectory`. If a co-located file is showing up as a route, check the glob.
- Route IDs include the full path beneath `routes/`. Don't rely on short names when matching by ID.

---

## 4. Middleware & SSR strategy

### SSR is on globally

[`react-router.config.js`](./react-router.config.js):

```js
export default {
  ssr: true,
  appDirectory: "app",
  future: {
    unstable_optimizeDeps: true
  }
};
```

Every route renders on the server first. Opt-out is **per-component**, not per-route — components that can't SSR (Swagger UI, the Slate-based ContentEditor, the Ace CodeArea, drag-drop builders) are wrapped in `<ClientOnly>` ([`app/components/global/utility/ClientOnly`](./app/components/global/utility/)). The route still SSRs; the wrapped subtree skips the server render and mounts only after hydration.

React Router 8 makes several former future flags the only behavior. They shape how this app is written:

- **Middleware always runs before loaders**, which is what makes the bootstrap pattern (next section) work.
- **Route modules are split**, so each route's `clientLoader` is its own chunk and loads in parallel with the component.
- **Data requests keep trailing slashes.** The root data request is `/_.data` (not `/_root.data`), so any cache or proxy rule keyed on `.data` must also match `_.data`.
- **`request` is the raw incoming request.** On a data request its URL carries a `.data` suffix and internal `_routes`/`index` params. **Loaders, actions, and middleware inspecting the URL must use the `url` argument, never `new URL(request.url)`.** `request` remains correct for headers, `request.json()`, and `request.signal`. Every loader helper (`loadList`, `loadEntity`, `authorize`, `requireLogin`, `checkLibraryMode`, `searchLoader`) takes `url`.
- **Builds use Vite's Environment API**, under which Vite doesn't supply `isSsrBuild`. [`vite.config.js`](./vite.config.js) therefore sets `noExternal` under `environments.ssr.resolve`, keyed on `command` instead. Keep the server build bundling its dependencies: some use directory imports that Node's ESM resolver rejects when left external, which fails at request time while still building cleanly.

### The server and runtime configuration

[`server.js`](./server.js) is the production server: an Express app that serves the built assets and hands everything else to React Router. It also provides the `/up` health check, the canonical-domain redirect, the optional `/api` and `/system` proxies (`CLIENT_SERVER_PROXIES`), and a clean shutdown. In development, Vite's dev server takes its place.

Values that vary by deployment (the client's URL and the API's) come from the server's environment when it starts, not from `import.meta.env`, which Vite would fix at build time. [`app/lib/config.js`](./app/lib/config.js) reads them, and `root.jsx` passes the public ones to the browser in an inline script, so one build or Docker image works for every deployment. Import `clientUrl`, `apiUrl`, or `apiRequestUrl` from `lib/config`; use `apiRequestUrl` for requests and `apiUrl` for links, since the server may reach the API at an internal address.

### `clientIpMiddleware`

[`app/lib/middleware/clientIp.server.js`](./app/lib/middleware/clientIp.server.js) makes the visitor's IP address available to the API client, which forwards it. Without it, the API would attribute every server-rendered request to the client server.

### `bootstrapMiddleware`

[`app/lib/middleware/bootstrap.server.js`](./app/lib/middleware/bootstrap.server.js) runs on every server request, before any loader. It:

1. Reads the `authToken` cookie from the request.
2. Builds an `ApiClient` with that token.
3. Fetches in parallel via `Promise.allSettled`: settings (always), pages (always), current user + reading groups (if authed).
4. Stashes the result on `routerContext` as `{ settings, auth: { user, authToken, readingGroups }, pages }`.
5. Clears the `authToken` cookie on the way out if the API rejected it (401 unverifiable / 419 expired), so a dead token isn't retried on every subsequent request. Other failures leave the cookie alone.

The middleware is exported from [`app/root.jsx`](./app/root.jsx):

```js
export const middleware = [clientIpMiddleware, bootstrapMiddleware];

export const loader = ({ context }) => context.get(routerContext);
```

Loaders read it via `context.get(routerContext)`. The result is also exposed to components through `AppContext` (see [`backend_data_patterns.md` §6](./router-migration-guides/backend_data_patterns.md)), so a deeply-nested component can `useContext(AppContext)` for settings/auth/pages without prop drilling or a loader of its own.

### Streaming SSR + styled-components

[`app/entry.server.jsx`](./app/entry.server.jsx) renders via `renderToPipeableStream` and uses styled-components' `ServerStyleSheet` to collect styles during render, then injects them at `</head>` in a custom transform stream. (The naive `interleaveWithNodeStream` approach re-parents the head and breaks meta tags; the custom injection avoids this.)

[`app/entry.client.jsx`](./app/entry.client.jsx) hydrates with `hydrateRoot(document, ...)`, wraps the tree in `StyleSheetManager` with a `shouldForwardProp` filter ([`app/lib/styled-components/shouldForwardProp.js`](./app/lib/styled-components/shouldForwardProp.js)) so styled-components doesn't pass our `$`-prefixed transient props through to the DOM. Note: **no `StrictMode`** — `@atlaskit/pragmatic-drag-and-drop` is not strict-mode safe.

#### Why styled-components?

Emotion does not support streaming SSR. The initial migration approach involved attempting a workaround as described [here](https://github.com/emotion-js/emotion/issues/2800#issuecomment-2644448182), but while this works with a Vite dev server, there was no reasonable way to prevent FOUC in a build. This motivated the switch from Emotion to styled-components, since styled-components supports streaming. The switch was largely mechanical, with a couple of caveats, in addition to the `shouldForwardProp` difference mentioned above:

1. The parser used by styled-components is stricter than Emotion's. Small style regressions are possible in places where Emotion's parser let a missing piece of punctuation in a style template literal slide. It also seems a little slower to render in dev.

2. There are HMR tradeoffs: babel-plugin-styled-components assigns each styled.X() call a stable componentId derived from filename + position-in-file (displayName: true, fileName: true in the plugin config). When you only change the underlying tag — styled.div → styled.p, or swap \<p> for an existing <Styled.P> — the componentId and the generated class names are unchanged, so React Refresh's heuristic decides "same component, no remount needed" and never re-evaluates the element type. Previously, these sorts of changes were picked up in HMR, since no stable componentIds were maintained for SSR.

### Token flow

- **Server**: cookie → middleware → `routerContext` → `queryApi` reads `context.get(routerContext)?.auth?.authToken`.
- **Client**: `queryApi` checks context first (still works for any in-flight loader call); falls back to reading the `authToken` cookie directly for client-side mutations and `clientLoader` calls.

The auth token is never thrown into a Redux store or React context for use in API calls — it's always pulled fresh from cookie or routerContext at the call site.

---

## 5. Data fetching & loaders

### Two-mode loader pattern

- **`loader`** runs on the server (and on the client during SPA navigations). Default for all routes; the only mode used in `backend/`.
- **`clientLoader`** runs only on the client, after hydration. Used selectively on frontend list routes (projects, journals, groups) so that filter/pagination changes skip the server round-trip while still getting SSR for first paint.

The pattern: pair a `loader` with a `clientLoader` built by `createListClientLoader`. On first render, the SSR `loaderData` is used directly. After hydration, the `clientLoader` takes over for subsequent visits to the same route. The `hydrateKey` option marks the SSR/client boundary so hydration mismatches can't happen.

```js
// app/routes/_frontend/projects/_index.jsx (sketch)
export const loader = ({ request, context }) =>
  loadList({ request, context, fetchFn: projectsAPI.index, options: { /* ... */ } });

export const clientLoader = createListClientLoader({
  hydrateKey: "__projectsHydrated",
  fetchFn: projectsAPI.index,
  options: { /* ... */ }
});
```

Why backend doesn't do this: backend pages are auth-gated (no SEO benefit from caching SSR HTML), every action triggers a `revalidate()` anyway, and consistent server-side fetching keeps the data flow simpler.

### Loader utilities

All in [`app/lib/react-router/loaders/`](./app/lib/react-router/loaders/). One-liners — see [`backend_data_patterns.md` §2](./router-migration-guides/backend_data_patterns.md) for full signatures.

| Utility | Purpose |
|---|---|
| `loadEntity` | Fetch a single entity. 404 on miss, redirect to login on 401. |
| `loadList` | Fetch a paginated list. Parses URL search params via `parseListParams`. |
| `loadParallelLists` | Fetch several lists in parallel. Each key resolves to `{ data, meta }` (never `undefined`), so failed requests degrade to `{ data: [], meta: null }` rather than throw. |
| `loadAllPages` | Eagerly fetch every page of a paginated request and merge them into one `{ data, meta }`. Pass `initial` to skip refetching page 1. Used in `clientLoader` to recreate the old `eagerLoad` Redux behavior. |
| `loadAllPagesParallel` | `loadAllPages` across multiple keys in parallel. Returns `{ [key]: { data, meta } }` (matches `loadParallelLists`) and accepts an `initials` map — typically the server loader's `loadParallelLists` output — so page 1 isn't refetched per key. |
| `authorize` | Run an ability check. Pass the **entity**, not a type string. |
| `requireLogin` | 302 to `/login?redirect_uri=...` if unauthed. |
| `parseListParams` | Pull `filters` + `pagination` out of a URL. |
| `createListClientLoader` | Build a `clientLoader` for list routes (sets `hydrate = true`). |
| `shouldRevalidate` | Used sparingly — primarily on the frontend layout to skip refetching reference data (e.g. subjects) that doesn't change within a session. Most routes rely on RR's default revalidation. |

### Component-side data access

```
own loader      → loaderData prop
parent loader   → useOutletContext()
deep nesting    → useLoaderEntity(type) / useLoaderCollection(type)
global state    → useContext(AppContext)
```

Outlet context is **minimal and predictable per section** — typically a single entity (`project`, `group`), occasionally a pair (`{ project, collection }`), or `{ entity, closeUrl }` for drawer routes. Don't pass callbacks through context. Children don't need a refresh callback either: their writes go through actions, and React Router reloads the page's loaders afterward.

Data that can't come from the page's loaders, such as a modal opened on demand, comes from a resource route. See [On-demand reads](#on-demand-reads-resource-routes--useresourceloader).

---

## 6. Forms & mutations

### The pattern in three examples

Every piece of data a component shows comes from one of three places, and every write goes through one place.

**1. A read: route loader + `useLoaderData`.** The route's loader fetches what the page needs. Components read it with `useLoaderData()`, `useRouteLoaderData(routeId)` for a parent's data, or `useOutletContext()` when the parent passes it down.

```jsx
// app/routes/backend/records/features/_index.jsx
export const loader = async ({ url, context }) =>
  loadList({ url, context, fetchFn: featuresAPI.index });

export default function FeaturesList() {
  const { data: features, meta } = useLoaderData();
  // ...
}
```

Filters and pagination belong in the URL (`usePageParam`, `useListSearchParams`), so changing them reruns the loader. There's no component-level fetching.

**2. A write: route action + `useActionSubmit` (or a form).** A route's `action` performs the write. Forms submit to it through `FormContainer.Form`. For other writes (toggles, deletes, reorders), the action dispatches on an `intent` built with [`intentAction`](./app/lib/react-router/helpers/intentAction.js), and components submit to it with [`useActionSubmit`](./app/hooks/useActionSubmit/index.js):

```jsx
// same route file
export const action = intentAction({
  togglePublished: ({ data }) =>
    featuresAPI.update(data.id, { attributes: { live: data.live } })
});

export default function FeaturesList() {
  const { submit } = useActionSubmit();
  const togglePublished = feature =>
    submit("togglePublished", { id: feature.id, live: !feature.attributes.live });
  // ...
}
```

`submit(intent, payload)` returns a promise. It resolves with the action's result once React Router has reloaded the page's loaders, so the UI already shows the change. If the API returns errors, it rejects with an `ActionError` carrying `error.status` and `error.body.errors`. After the write, the loaders reload and the list updates without a manual `refresh()`.

**3. An on-demand load: resource route + `useResourceLoader`.** Some data isn't part of any page: a search modal, a slideshow's next page, the annotations in a reader drawer. A file under `routes/data/` serves it as a resource route, which has a loader and no component:

```js
// app/routes/data/resource-collections/$id/resources.js
export const loader = resourceLoader(({ query, params }) =>
  resourceCollectionsAPI.collectionResources(params.id, query.filters, query.pagination)
);
```

A component loads it when needed, using a fetcher:

```jsx
const { data, meta, loaded } = useResourceLoader(
  resourcePath(`/data/resource-collections/${id}/resources`, {
    pagination: { number: page, size: 20 }
  }),
  { enabled: open }
);
```

`resourcePath` encodes each param as JSON in the query string, and `resourceLoader` decodes it into `query`. The fetcher reloads whenever the path changes. Because fetcher data is revalidated after every action, the result stays current after writes too. If the request fails, the loader returns `{ data: null, error }` instead of throwing, so a failed modal doesn't take down the page's error boundary.

### Where a write's action lives

- **The route that shows the data**, when the component that writes is only used on that route. Call `useActionSubmit()` with no argument to submit to the current route.
- **A shared action under `routes/actions/`**, when the component appears on many routes (comments, annotations, collecting, reading-group membership). Pass the path, as in `useActionSubmit("/actions/comments")`. These actions use `intentAction` too, with `requireAuth: true`.

### `intentAction` and `useActionSubmit` options

```js
export const action = intentAction(
  {
    // A function returns the API request (or an array, run in order).
    destroy: ({ data }) => projectsAPI.destroy(data.id),
    // An object can also redirect after success.
    archive: {
      mutation: ({ data }) => projectsAPI.update(data.id, { attributes: { archived: true } }),
      redirectTo: ({ params }) => `/backend/projects/${params.id}`
    }
  },
  { requireAuth: true, errorMessage: "Couldn't save" }
);
```

- A submission without an `intent` runs `save`, so a `formAction` config can be reused as `save: { mutation, redirectTo }` next to other intents.
- Unknown intents return an error instead of throwing.
- The caller can pass `redirectTo` in the payload, for example `submit("destroy", { id, redirectTo: "/my/groups" })` to leave a page whose entity was just deleted. Only same-site paths are followed: `//host` and absolute URLs are ignored. The promise resolves with `{ redirected: true }` as the navigation starts, so a toast can still be shown.
- `useActionSubmit(path, { revalidate: false })` skips reloading loaders. Use it for writes that don't change what's on screen, such as analytics events, creating a subject from a picker, a tree that updates itself optimistically, or deleting the account.
- Submissions made in quick succession are queued and sent in order, so one doesn't cancel the next.

### Preferred path for forms: route action + `formAction` helper

For any single-mutation form, the action is a one-liner with [`formAction`](./app/lib/react-router/helpers/formAction.js):

```js
export const action = formAction({
  mutation: ({ data, params }) => projectsAPI.update(params.id, data)
});
```

Add `redirectTo: ({ result }) => "/path"` when the action should navigate; omit it when the route should stay put (React Router auto-revalidates the parent loader). Two more knobs:

- `requireAuth: true` — reject unauthenticated requests with the canonical [`unauthorizedError()`](./app/lib/react-router/helpers/unauthorizedError.js) shape.
- `errorMessage: "..."` — fallback message for errors that don't carry their own `errors` payload.

### Wiring `FormContainer.Form` to a route action

`FormContainer.Form` accepts two new props that connect it to a route action — pick whichever fits the calling pattern.

**`fetcher` — when the form lives directly in the route component.** Submit state, errors, and the navigation blocker all wire up automatically; success notifications come from the optional `notifyOnSuccess` prop.

```jsx
const fetcher = useFetcher();

<FormContainer.Form
  model={settings}
  fetcher={fetcher}
  notifyOnSuccess={{
    heading: t("notifications.settings_save_success_heading"),
    body: t("notifications.settings_save_success_body")
  }}
>
  {/* fields */}
</FormContainer.Form>;
```

**`submit` + `errors` — when the form is in a child component or you need more control over submission.** Pair `useSubmit()` (called in the route) with `actionData?.errors` (read from the action's return value) and pass both down. The form serializes its model to JSON and submits via the supplied `submit` function.

```jsx
// in the route component
const submit = useSubmit();
return <GroupSettingsForm submit={submit} errors={actionData?.errors || []} />;

// in the form component
<FormContainer.Form model={group} submit={submit} errors={errors}>
  {/* fields */}
</FormContainer.Form>;
```

In both cases the route's `action` (typically built with `formAction`) is what actually runs the mutation — these props are just how the form connects to it.

### Reshaping submission data with `formatData`

`FormContainer.Form` accepts a `formatData` function that runs against the model just before submission — useful any time the form's shape doesn't match what the API expects. One pattern worth flagging is the [`mergeImageAltText`](./app/lib/react-router/helpers/mergeImageAltText.js) helper, which reconciles the form's flat alt-text fields (`thumbnailAltText`, `heroAltText`, etc.) with the API's nested shape (`thumbnail: { altText }`). Pair it with any image `<Form.Upload>` that exposes `altTextName`:

```js
const formatData = data => ({
  ...data,
  attributes: mergeImageAltText(data?.attributes, "thumbnail")
});

<FormContainer.Form
  model={resourceCollection}
  fetcher={fetcher}
  formatData={formatData}
>
  <Form.Upload
    name="attributes[thumbnail]"
    altTextName="attributes[thumbnailAltText]"
  />
</FormContainer.Form>;
```

The helper takes any number of image-field names — `mergeImageAltText(attrs, "hero", "avatar")` — and is a no-op for fields that don't have a paired `*AltText` value.

### Toast notifications

The app exposes a global notification system through [`NotificationProvider`](./app/contexts/NotificationProvider.jsx) (mounted in `root.jsx`). Components read it with the `useNotifications` hook to get `addNotification`, `removeNotification`, and `removeNotifications` (scoped). For form success toasts, just pass `notifyOnSuccess={{ heading, body }}` to `FormContainer.Form` — the wiring runs automatically when the action returns `{ success: true }`. For imperative cases (post-delete confirmation, async-failure feedback) call `addNotification({ level, id, heading, body, expiration, scope })` directly. Notifications de-dupe by `id`, auto-dismiss on `expiration` (default 5s), and accept a `scope` (`"global"` by default; `"drawer"` to render inside an open drawer instead of the global container). Toast strings live in `shared/notifications.json` and are referenced as `t("notifications.*")`.

### When to write a manual action

Only when you need a return value other than `{ success: true, result }`, `{ errors }` or a redirect. For several intents on one route, use `intentAction`. Use `unauthorizedError()` for auth gating, which keeps response shapes consistent with `formAction` and `intentAction`.

### The exception: autosave

[`useAutosave`](./app/hooks/useAutosave/index.js), which saves the text section editor's drafts, calls the API directly instead of submitting to a route action. When a submission can't reach the server, React Router replaces the page with its error boundary, and autosave exists for the moment the connection drops. It keeps each change in `localStorage` until the API confirms it. Don't copy this for ordinary writes.

### Opting out of revalidation

When an action shouldn't reload every loader on the page, export `shouldRevalidate` from the route. It receives the submitted `json`, so it can skip specific intents. For example, the content-block drawer skips the reload after a delete, because the drawer is about to close:

```js
export const shouldRevalidate = ({ json, defaultShouldRevalidate }) =>
  json?.intent === "destroy" ? false : defaultShouldRevalidate;
```

### `throw redirect()`, never `return`

Every redirect in this codebase uses `throw redirect(...)`. This is consistent with how React Router models responses (loaders/actions throw `Response`-shaped values to short-circuit), and it unmounts the component cleanly so transitional UI doesn't flash.

### CSRF: actions require a matching `Origin`

Since React Router 7.12, every action request is origin-checked on the server. The check compares the `Origin` header against `new URL(request.url).origin` — **including the scheme and port** — and returns a bare `400 Bad Request` on mismatch. A missing or `null` `Origin` skips the check entirely, so server-to-server and `curl` calls are unaffected.

It applies to document submissions to routes with a component and to all `.data` requests, so it covers `FormContainer.Form`, `useFetcher`, and `useSubmit`. It does **not** cover a direct `POST` to a resource route, such as `/actions/login` without the `.data` suffix. The `authToken` cookie is set with `SameSite=Lax` so that browsers don't send it with those requests from other sites. Loaders are never checked. This is invisible in local development because the client is served directly by the React Router server with nothing in front of it, but if triggered in a deploy utilizing a proxy, the symptom presents as "login is broken," not as a proxy misconfiguration.

Preferred fix is to have the proxy preserve the client's `Host` end-to-end (`proxy_set_header Host $http_host`, which keeps the port) or send `X-Forwarded-Host`, and to send `X-Forwarded-Proto`. `server.js` trusts both, and assumes the scheme of `CLIENT_URL` for requests to that host when the proxy doesn't report one. Failing that, add the internal origin to `allowedActionOrigins` in [`react-router.config.js`](./react-router.config.js), which accepts exact hosts and `*`/`**` wildcards.

See [`backend_data_patterns.md` §5](./router-migration-guides/backend_data_patterns.md) for the full mutation matrix including `useSubmit` and direct `queryApi` patterns.

---

## 7. Authorization

The model is layered, with a clear rule for which layer to use:

| Layer | When |
|---|---|
| `authorize()` in loader | The route fetches its own entity. Run after `loadEntity`. |
| `useAuthorizeRoute()` in component | The route gets its entity from a parent layout via outlet context. |
| Parent layout authorizes for whole subtree | Don't duplicate auth in children. |

The component-level hook is for sub-layouts that broaden or refine the parent's auth check. If a child needed its own server fetch *only to run a different auth check*, the hook avoids that — the child reads the entity from outlet context and authorizes client-side.

```js
// loader-level
await authorize({ request, context, ability: "update", entity: project });

// component-level (parent already provided the entity)
useAuthorizeRoute({ entity: project, ability: "manageResources" });
```

**Pass the entity, not a type string.** `authorize({ ability: "update", entity: ["journal"] })` checks "can this user update *any* journal"; `authorize({ ability: "update", entity: project })` checks "can this user update *this* journal." Almost always you want the latter.

The middleware-fetched user/auth state is also exposed on `AppContext`, so components rendering conditionally on auth (login buttons, edit links) read it from context — no prop drilling, no extra fetch.

Error responses surface through ErrorBoundaries:
- 401 → `requireLogin` issues a `redirect("/login?redirect_uri=...")`
- 403 → throws a `Response` with status 403; section ErrorBoundary catches via `isRouteErrorResponse()`

See [`backend_data_patterns.md` §2](./router-migration-guides/backend_data_patterns.md) for the decision matrix and edge cases.

---

## 8. Drawer routes

Some flows render a child route as a slide-in drawer over its parent (new/edit overlays in admin records, the group editor, the section editor). The pattern uses a single component, [`OutletWithDrawers`](./app/components/global/router/OutletWithDrawers/index.js), in the parent layout and a `handle` export on each drawer-eligible child.

**Enabling the drawer in a child route:**

```js
export const handle = { drawer: true };
```

**Parent layout — single-drawer case** (one drawer config for all drawer children):

```jsx
<OutletWithDrawers
  context={readingGroup}
  drawerProps={{
    context: "frontend",
    size: "wide",
    position: "overlay",
    lockScroll: "always",
    closeUrl: editRoute
  }}
/>
```

**Parent layout — multi-drawer case** (different drawers need different focus-trap or animation settings, which can't be reconfigured after mount). Pass `drawerProps` as an array; the matching child sets a string in its handle:

```jsx
// in the layout
<OutletWithDrawers
  context={text}
  drawerProps={[
    { context: "editor", size: "wide", entrySide: "top", padding: "xl" },
    { context: "ingestion", size: "default", padding: "default" }
  ]}
/>;

// in the child route
export const handle = { drawer: "editor" };
```

### Options

| Prop | Purpose |
|---|---|
| `drawerProps` | Single object or array of configs. Each config is forwarded to `Drawer.Wrapper` and supports `size`, `position`, `padding`, `lockScroll`, `closeUrl`, `entrySide`, `fullScreenTitle`, `icon`, `wide`, etc. |
| `drawerCondition` | Boolean (default `true`). When `false`, drawers don't render at all and the bare outlet renders instead. Useful when the layout sometimes shows its child inline (e.g. `drawerCondition={!id}`). |
| `context` | Forwarded to the rendered `<Outlet>`. Children read it with `useOutletContext()`. |

Behaviour notes:
- Only one drawer is open at a time. With an array, the open drawer is the one whose `context` matches the child's `handle.drawer` string; with `handle.drawer: true`, the drawer with `context: "backend"` (the default) opens.
- All drawers in the array stay mounted off-screen so animations survive route changes — that's why multi-drawer configs are an array rather than conditionally-rendered components.
- For mixed layouts where some children are drawers and others aren't, `OutletWithDrawers` renders both: the bare outlet for non-drawer children plus the drawer wrappers for drawer children.

---

## 9. Section conventions: frontend / backend / reader / lti

The sections look similar at the file level but have meaningfully different data strategies. Pick the right one before you start writing.

### `_frontend/` — public pages

- **SSR-first** for SEO and time-to-first-paint.
- List routes use `createListClientLoader` so filter/pagination changes don't round-trip to the server after hydration.
- Auth is mostly read-only — checks for personalization (favorites, joined groups) but doesn't gate access.
- Outlet context typically a single entity or a paired (project + collection).
- Search keeps its query in the URL (`hooks/search/useSearch`, form-native submission) and its results in the route loader (`searchLoader` → `SearchResultsProvider`). The header dialog and reader menu use the `Controlled` providers with client-side fetches instead.

### `backend/` — admin

- **Server loaders only.** Every action's revalidation goes through the server, keeping cache coherence simple.
- Heavy use of `_layout.jsx`: parent fetches the entity + runs `authorize`, children consume via outlet context.
- Heavy use of drawer routes for new/edit overlays — see §8.
- No `clientLoader` — there's nothing to gain from it given the data is already auth-gated and revalidated per-mutation.

### `read/$textId/` — reader

- One text per URL, with section/annotation routes nested under it.
- Loaders fetch text and section data server-side, often in parallel via `loadParallelLists` (e.g. section + annotations + resources + resource collections together).
- Per-user UI state — typography, color scheme, and other reading preferences — lives in `ReaderContext` (a reducer-based context backed by user preferences).

### `lti/deep_linking/` — LTI picker

- Runs inside an LMS iframe with no frontend chrome; the layout mounts `DeepLinkingProvider`, which owns the session token (captured from `?lti_context` and kept in sessionStorage), its validation status, and the selection cart.
- Initial render is identical on server and client (`status: "loading"`); the token is validated against the API after mount.
- Search reuses the frontend search components; the loader injects the LTI default facets (`filters.js`). Detail routes load all pages of child collections up front.

---

## 10. Code splitting & lazy loading

§4 introduced `<ClientOnly>` for SSR opt-out. The same wrapper is also used to keep heavy, admin-only libraries out of the main bundle — the difference is that those are paired with `React.lazy` so the JS itself doesn't ship until a route that needs it renders.

Three components account for almost all of the lazy-loaded weight:

| Component | Approx. chunk size | Loaded on |
|---|---|---|
| `SwaggerUI` ([`components/frontend/ApiDocs/SwaggerUi.js`](./app/components/frontend/ApiDocs/SwaggerUi.js)) | ~1.3 MB | `/docs.api` only |
| `ContentEditor` ([`components/global/form/ContentEditor/components/Wrapper.js`](./app/components/global/form/ContentEditor/components/Wrapper.js)) | ~1 MB | Admin section/text editing (Slate) |
| `CodeArea` ([`components/global/form/CodeArea/AceEditor.js`](./app/components/global/form/CodeArea/AceEditor.js)) | ~600 KB | Admin code/CSS/HTML fields (Ace) |

The pattern in each:

```jsx
const Editor = lazy(() => import("./components/Wrapper"));

<ClientOnly>
  <Suspense fallback={null}>
    <Editor {...props} />
  </Suspense>
</ClientOnly>
```

Why both `lazy` and `<ClientOnly>`:

- **`lazy` + `<Suspense>`** splits the component into its own bundle. The chunk only ships when a route renders the component, so users browsing the public site never download the admin editors.
- **`<ClientOnly>`** ([`app/components/global/utility/ClientOnly.js`](./app/components/global/utility/ClientOnly.js)) returns `null` on the server and only renders children after `useHasMounted()` flips post-hydration. Necessary because Slate, Ace, Coloris (the color picker), and Swagger UI all touch browser APIs during render and would crash or mismatch under SSR.

These three chunks are the reason `vite.config.js` raises `chunkSizeWarningLimit` to 1500 KB — they're working as intended, not regressions. Other components use `<ClientOnly>` *without* `lazy` (date pickers, drag-drop builders) when SSR mismatch is the only concern and the bundle weight is already acceptable.

---

## 11. Error boundaries

Three layers, each catching errors at a different scope:

- **Root** — [`app/RootErrorBoundary.jsx`](./app/RootErrorBoundary.jsx). Catches errors thrown above any section, including errors during root loader / middleware. Renders bare HTML with the typekit link inlined so it works even when nothing else has hydrated.
- **Per-section** — [`app/routes/_frontend/ErrorBoundary.jsx`](./app/routes/_frontend/ErrorBoundary.jsx), [`app/routes/backend/ErrorBoundary.jsx`](./app/routes/backend/ErrorBoundary.jsx), [`app/routes/read/$textId/ErrorBoundary.jsx`](./app/routes/read/$textId/ErrorBoundary.jsx). Catch thrown 4xx `Response` objects via `isRouteErrorResponse()` and render the error inside the section's chrome (header, footer, etc.).

`ErrorBoundary.jsx` files are excluded from automatic route resolution by `ignoredRouteFiles` in `app/routes.js`. Each section's `_layout.jsx` re-exports `ErrorBoundary` so React Router picks it up.

The convention for raising errors from loaders/actions:

```js
throw data("Not found", { status: 404 });
throw redirect("/login?redirect_uri=...");
```

The ErrorBoundary inspects `error.status` to decide what to render. Runtime errors (uncaught exceptions, render errors) bubble to the root boundary.

---

## 12. Cheat sheet for new contributors

Before writing a new route, work through this:

- **Section?** `_frontend/`, `backend/`, or `read/`. The patterns differ; don't mix.
- **What data does this route need?**
  - Single entity → `loadEntity`.
  - List → `loadList`. Add `clientLoader` via `createListClientLoader` if it's a frontend list with filters.
  - Multiple unrelated lists → `loadParallelLists`. Pair with `loadAllPagesParallel` in a `clientLoader` (passing the server result as `initials`) when the route needs every page eagerly loaded.
  - Single paginated list that needs every page → `loadAllPages` in a `clientLoader`, passing the server loader's page-1 result as `initial`.
- **Does the parent already fetch what I need?** If yes, use `useOutletContext()` and skip the loader.
- **Auth?**
  - Loader fetches the entity → `authorize()` in loader.
  - Entity comes from parent → `useAuthorizeRoute()` in component.
  - Parent already authorizes the same ability → don't duplicate.
- **Mutations?**
  - Form submission → route `action` + `formAction` helper.
  - Buttons, toggles, deletes → `intentAction` in the route + `useActionSubmit()` in the component. Don't call `revalidate()` afterward; React Router already reloads the loaders.
  - A component used across many routes → a shared action under `routes/actions/` + `useActionSubmit("/actions/...")`.
- **Data loaded on demand (modals, drawers, "load more")?** A resource route under `routes/data/` built with `resourceLoader`, read with `useResourceLoader`.
- **SSR-incompatible component?** Wrap in `<ClientOnly>`.
- **Co-located files?** `styles.js`, `filters.js`, `ErrorBoundary.jsx` are auto-excluded from route resolution; everything else under a route directory becomes a route.

When in doubt, [`backend_data_patterns.md`](./router-migration-guides/backend_data_patterns.md) has the in-depth notes on the loader and form helpers — the patterns it documents apply across all three sections.

---

## 13. Types

TypeScript checks the app, one file at a time ([`tsconfig.json`](./tsconfig.json)):

- `.ts` and `.tsx` files are always checked, in strict mode. Write new modules in TypeScript.
- A `.js` file is checked once its first line is `// @ts-check`. Its JSDoc becomes its types.
- Other `.js` files aren't checked. TypeScript still reads their JSDoc to type what they export, so a wrong `@returns` can cause errors elsewhere.

`pnpm typecheck` generates React Router's route types (`react-router typegen`, into the gitignored `.react-router/`) and then runs `tsc`. CI runs it next to lint. A route written in TypeScript imports its own types:

```ts
import type { Route } from "./+types/settings";

export const loader = async ({ url, context }: Route.LoaderArgs) => { /* ... */ };
```

The data helpers are already typed: `intentAction`, `useActionSubmit`, `resourceLoader` and `useResourceLoader`, with shared shapes in [`lib/react-router/types.ts`](./app/lib/react-router/types.ts). For example, `useResourceLoader<Annotation[]>(path)` types `data`.

TypeScript is pinned below 6.1 because typescript-eslint, which parses `.ts` files for ESLint, doesn't support newer versions yet. TypeScript 7 (the native compiler) can replace it once it does.
