const ENTITY_PATHS = {
  Journal: slug => `/journals/${slug}`,
  Project: slug => `/projects/${slug}`,
  ProjectCollection: slug => `/project-collections/${slug}`,
  Text: slug => `/read/${slug}`,
  TextSection: (slug, parent) => `/read/${parent}/section/${slug}`,
  Resource: (slug, parent) => `/projects/${parent}/resource/${slug}`,
  ResourceCollection: (slug, parent) =>
    `/projects/${parent}/resource-collection/${slug}`
};

/**
 * Resolves the client path to navigate to after authentication.
 *
 * Shared by the /oauth route and the account-linking success paths, where
 * the API returns the same query string in `meta.redirect`.
 *
 * @param {string|URLSearchParams|null|undefined} query - A query string (with
 *   or without a leading "?"), a URLSearchParams instance, or nothing.
 * @returns {string} The path to redirect to.
 */
export function resolveAuthRedirect(query) {
  const params =
    query instanceof URLSearchParams ? query : new URLSearchParams(query || "");

  const explicit = params.get("redirect_path");
  // Only follow paths on this site: the value can come straight from the URL.
  if (explicit && /^\/(?![/\\])/.test(explicit)) return explicit;

  const build = ENTITY_PATHS[params.get("redirect_type")];
  return build ? build(params.get("redirect_id"), params.get("parent")) : "/";
}
