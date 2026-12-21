import { redirect } from "react-router";
import { routerContext } from "app/contexts";
import { queryApi } from "api";
import handleActionError from "./handleActionError";
import unauthorizedError from "./unauthorizedError";

// A path on this site: "/x", but not "//host" or "/\\host"
const isLocalPath = path =>
  typeof path === "string" && /^\/(?![/\\])/.test(path);

/**
 * Builds a route action that handles several kinds of write. The client posts
 * JSON with an `intent` naming the write; the rest of the body is `data`.
 * A body without an intent (what `FormContainer.Form` sends) runs `save`.
 *
 *   export const action = intentAction({
 *     save: ({ data, params }) => projectsAPI.update(params.id, data),
 *     destroy: {
 *       mutation: ({ params }) => projectsAPI.destroy(params.id),
 *       redirectTo: () => "/backend/projects/all"
 *     }
 *   });
 *
 * Each intent is a function returning an API request, or an object with:
 *   mutation    returns an API request, or an array of them to run in order
 *   redirectTo  ({ result, data, params }) => path to go to afterwards
 *
 * A submission may also name a path in `redirectTo` (shared components use
 * this to leave a page whose record they deleted); only paths on this site
 * are followed. An intent's own `redirectTo` wins.
 *
 * Returns `{ success: true, result }` with the API's response, or
 * `{ errors }`. React Router then reloads the page's loaders, so callers
 * don't refresh anything themselves.
 *
 * Options: `requireAuth` refuses anonymous requests; `errorMessage` is used
 * for errors that carry no message of their own.
 */
export default function intentAction(
  intents,
  { requireAuth = false, errorMessage } = {}
) {
  return async function action({ request, context, params }) {
    if (requireAuth) {
      const { auth } = context.get(routerContext) ?? {};
      if (!auth?.authToken) return unauthorizedError();
    }

    const {
      intent = "save",
      redirectTo: requestedRedirect,
      ...data
    } = await request.json();
    const handler = Object.hasOwn(intents, intent) ? intents[intent] : null;
    if (!handler) return { errors: [{ detail: `Unknown intent: ${intent}` }] };

    const { mutation, redirectTo } =
      typeof handler === "function" ? { mutation: handler } : handler;

    try {
      const requests = await mutation({ data, params, context });
      let result;
      for (const req of [requests].flat()) {
        // eslint-disable-next-line no-await-in-loop -- later requests may depend on earlier ones
        result = await queryApi(req, context);
        if (result?.errors) return { errors: result.errors };
      }
      if (redirectTo) throw redirect(redirectTo({ result, data, params }));
      if (isLocalPath(requestedRedirect)) throw redirect(requestedRedirect);
      return { success: true, result: result ?? null };
    } catch (error) {
      return handleActionError(error, errorMessage);
    }
  };
}
