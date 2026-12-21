import { queryApi } from "api";
import loadAllPages from "./loadAllPages";
import readResourceParams from "./readResourceParams";

/**
 * Builds the loader of a resource route under `routes/data/`, which serves
 * data that `useResourceLoader` loads on demand.
 *
 *   export const loader = resourceLoader(({ query }) =>
 *     projectsAPI.resources(query.projectId, query.filters, query.pagination)
 *   );
 *
 * `request` gets `{ query, params, context }`, where `query` holds the values
 * `resourcePath` put in the URL, and returns an API request. With
 * `loadAll: true`, or `all: true` in the query, every page is fetched and
 * merged.
 *
 * Returns `{ data, meta }`. A failed request returns `{ data: null, meta: null,
 * error }` rather than throwing: what's loaded on demand is usually part of a
 * page, and a thrown error would replace the whole page with an error screen.
 */
export default function resourceLoader(request, { loadAll = false } = {}) {
  return async function loader({ url, params, context }) {
    const query = readResourceParams(url);
    try {
      const req = await request({ query, params, context });
      const result =
        loadAll || query.all === true
          ? await loadAllPages({ request: req, context })
          : await queryApi(req, context);
      return { data: result?.data ?? null, meta: result?.meta ?? null };
    } catch (error) {
      if (error instanceof Response) throw error;
      return {
        data: null,
        meta: null,
        error: error?.body?.errors?.[0]?.detail ?? error?.message ?? "Error"
      };
    }
  };
}
