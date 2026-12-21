/**
 * Reads the params `resourcePath` (hooks/useResourceLoader) put in a resource
 * route's URL. Values that aren't valid JSON are left as strings.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the values are whatever JSON the caller sent
export type ResourceParams = Record<string, any>;

export default function readResourceParams(url: URL): ResourceParams {
  const params: ResourceParams = {};
  url.searchParams.forEach((value, key) => {
    try {
      params[key] = JSON.parse(value);
    } catch {
      params[key] = value;
    }
  });
  return params;
}
