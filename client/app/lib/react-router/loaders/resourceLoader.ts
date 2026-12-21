import { queryApi } from "api";
import loadAllPages from "./loadAllPages";
import readResourceParams, { type ResourceParams } from "./readResourceParams";
import type {
  LoaderFunctionArgs,
  Params,
  RouterContextProvider
} from "react-router";
import type { ApiRequest } from "../types";

interface ResourceRequestArgs {
  query: ResourceParams;
  params: Params;
  context: Readonly<RouterContextProvider>;
}

export interface ResourceLoaderData<Data = unknown, Meta = unknown> {
  data: Data | null;
  meta: Meta | null;
  error?: string;
}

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
export default function resourceLoader(
  request: (args: ResourceRequestArgs) => ApiRequest | Promise<ApiRequest>,
  { loadAll = false }: { loadAll?: boolean } = {}
) {
  return async function loader({
    url,
    params,
    context
  }: LoaderFunctionArgs): Promise<ResourceLoaderData> {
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
      const failure = error as {
        body?: { errors?: { detail?: string }[] };
        message?: string;
      };
      return {
        data: null,
        meta: null,
        error: failure?.body?.errors?.[0]?.detail ?? failure?.message ?? "Error"
      };
    }
  };
}
