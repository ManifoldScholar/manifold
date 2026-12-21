/**
 * Reads the first error message from a rejected API call. Most endpoints return
 * `errors: [{ detail }]`, but some return `errors: ["message"]`.
 *
 * @param {Object} error - The value queryApi rejected with
 * @returns {string|undefined}
 */
export default function getApiErrorMessage(error) {
  const first = error?.body?.errors?.[0];
  if (typeof first === "string") return first;
  return typeof first?.detail === "string" ? first.detail : undefined;
}
