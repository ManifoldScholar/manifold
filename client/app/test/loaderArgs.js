import { RouterContextProvider } from "react-router";
import { routerContext } from "app/contexts";

export function buildUser({ kind = "reader", ...attributes } = {}) {
  return { id: "user-1", type: "users", attributes: { kind, ...attributes } };
}

/**
 * Builds the arguments React Router passes to loaders. Pass `user` to be logged
 * in, and `settings` for the site's settings attributes.
 */
export function loaderArgs(
  path = "/",
  { params = {}, user = null, settings = {} } = {}
) {
  const url = new URL(path, "http://client.test");
  const context = new RouterContextProvider();
  context.set(routerContext, {
    settings: { attributes: settings },
    auth: user ? { user, authToken: "token", readingGroups: [] } : null,
    pages: []
  });
  return { url, params, context, request: new Request(url) };
}

/** Resolves to whatever `fn` throws, as `{ status, location, data }`. */
export async function thrownBy(fn) {
  try {
    await fn();
  } catch (error) {
    if (error instanceof Response)
      return { status: error.status, location: error.headers.get("Location") };
    // react-router's data()
    if (error?.type === "DataWithResponseInit")
      return { status: error.init?.status, data: error.data };
    throw error;
  }
  throw new Error("Expected a redirect or an error response");
}
