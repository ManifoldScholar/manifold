import { useCallback, useEffect } from "react";
import { useFetcher } from "react-router";

/**
 * Loads data that can't belong to the page's own loaders (a modal, a drawer
 * panel, a comment thread opened on demand) from a resource route under
 * `routes/data/`, through a fetcher.
 *
 *   const path = resourcePath("/data/annotations", { filters, pagination });
 *   const { data, meta, loaded } = useResourceLoader(path, { enabled: open });
 *
 * Loads whenever `path` changes. React Router reloads it after any action, as
 * it does the page's loaders, so writes elsewhere on the page show up here
 * without a manual refresh. With `enabled: false` (or no path) nothing loads
 * and the data is null.
 */
export default function useResourceLoader(path, { enabled = true } = {}) {
  const { load, data: fetched, state } = useFetcher();
  const active = enabled && !!path;

  useEffect(() => {
    if (active) load(path);
  }, [active, path, load]);

  const reload = useCallback(() => {
    if (active) return load(path);
  }, [active, path, load]);

  const loaded = active && state === "idle" && fetched !== undefined;

  return {
    data: active ? (fetched?.data ?? null) : null,
    meta: active ? (fetched?.meta ?? null) : null,
    loaded,
    loading: active && state !== "idle",
    reload
  };
}

/**
 * Builds a resource route URL. Each value is sent as JSON so filters and
 * pagination arrive with their shape intact; `readResourceParams` reads them.
 * Null and undefined values are left out.
 */
export function resourcePath(path, params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null)
      search.set(key, JSON.stringify(value));
  });
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}
