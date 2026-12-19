import { vi } from "vitest";

/**
 * Answers API requests with canned responses, so tests exercise the real API
 * client. Returns the mock, to check which requests were made.
 *
 *   mockApi({ "GET /api/v1/projects/moby": { data: project } });
 *   mockApi({ "GET /api/v1/projects/moby": { status: 404, errors: [] } });
 *
 * Keys leave out the query string. Values are response bodies, or functions of
 * the request's URL that return them; `status` sets the status code.
 */
export default function mockApi(routes) {
  const fetchMock = vi.fn(async (input, { method = "get" } = {}) => {
    const url = new URL(input);
    const key = `${method.toUpperCase()} ${url.pathname}`;
    if (!(key in routes)) throw new Error(`No mock for ${key}`);
    const route = routes[key];
    const { status = 200, ...body } =
      typeof route === "function" ? route(url) : route;
    return Response.json(body, { status });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
