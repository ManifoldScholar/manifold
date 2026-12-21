/** An error in the JSON:API shape the Manifold API returns. */
export interface ApiError {
  detail?: string;
  title?: string;
  source?: { pointer?: string };
}

/**
 * A request descriptor built by the API clients in `lib/api` (for example
 * `projectsAPI.update(id, changes)`), which `queryApi` sends.
 */
export type ApiRequest = Record<string, unknown>;

/** What a route action built with `formAction` or `intentAction` returns. */
export type ActionResult<Result = unknown> =
  | { success: true; result: Result }
  | { errors: ApiError[]; status?: number };
