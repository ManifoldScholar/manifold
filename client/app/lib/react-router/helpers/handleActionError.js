/**
 * Handles errors in route actions. Returns standardized error response
 * or re-throws redirects.
 *
 * @param {any} error - The error to handle: what the API client rejected
 *   with, an Error, or a Response
 * @param {string} [fallbackMessage] - Used when the error carries no detail of its own
 * @returns {{ errors: import("../types").ApiError[], status?: number }}
 *   The errors, or throws the Response for redirects
 */
export default function handleActionError(
  error,
  fallbackMessage = "An unexpected error occurred"
) {
  // Re-throw redirects (3xx) - these need to trigger navigation
  if (error instanceof Response && error.status >= 300 && error.status < 400) {
    throw error;
  }

  // ApiClient rejects with { status, body: { errors: [...] } } for JSON:API
  // errors. The status lets callers tell, say, a conflict from a failure.
  if (error?.body?.errors) {
    return error.status
      ? { errors: error.body.errors, status: error.status }
      : { errors: error.body.errors };
  }

  // Network errors, non-JSON responses
  return {
    errors: [
      {
        detail:
          error?.body?.exception ||
          error?.body?.error ||
          error?.message ||
          fallbackMessage,
        status: error?.body?.status
      }
    ]
  };
}
