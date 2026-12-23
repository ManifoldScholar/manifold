const { activity, manifoldOrigin } = document.body.dataset;
// Kept because the editor page replaces `window.parent`: see edit.js.
const host = window.parent;
const token = new URLSearchParams(window.location.search).get("t");
// Lumi's components copy the page's query string onto H5P's URLs, and garble it
// on the way. They don't need it: the server puts the token where it belongs.
window.history.replaceState(null, "", window.location.pathname);

export { activity, manifoldOrigin };

export async function request(path, options = {}) {
  const response = await fetch(`/activities/${activity}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error);
  return body;
}

export function post(type, data, targetOrigin) {
  if (host !== window)
    host.postMessage({ type: `h5p:${type}`, activity, ...data }, targetOrigin);
}

/**
 * Lets the page around the iframe match its height to the activity. That page
 * may only start listening after the first report, so it can ask for another.
 */
export function reportHeight(targetOrigin) {
  let last;
  const report = () => post("resize", { height: last }, targetOrigin);
  new ResizeObserver(() => {
    const height = Math.ceil(document.body.getBoundingClientRect().height);
    const changed = height !== last;
    last = height;
    if (changed) report();
  }).observe(document.body);
  window.addEventListener("message", ({ source, data }) => {
    if (source === host && data?.type === "h5p:measure" && last !== undefined)
      report();
  });
}
