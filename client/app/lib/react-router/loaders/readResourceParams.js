/**
 * Reads the params `resourcePath` (hooks/useResourceLoader) put in a resource
 * route's URL. Values that aren't valid JSON are left as strings.
 */
export default function readResourceParams(url) {
  const params = {};
  url.searchParams.forEach((value, key) => {
    try {
      params[key] = JSON.parse(value);
    } catch {
      params[key] = value;
    }
  });
  return params;
}
