const EMBED_PATH = /^\/embed\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i;

/**
 * The id of the activity that an address shows, if it's an address in the H5P
 * service at `h5pUrl`. An activity's id is also the id of its resource.
 */
export function getServiceActivityId(src, h5pUrl) {
  if (!src || !h5pUrl) return null;
  if (!URL.canParse(src) || !URL.canParse(h5pUrl)) return null;
  const url = new URL(src);
  if (url.origin !== new URL(h5pUrl).origin) return null;
  return url.pathname.match(EMBED_PATH)?.[1] ?? null;
}
