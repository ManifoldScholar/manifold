import ApiClient from "./client";
import { routerContext } from "app/contexts";
import cookie from "js-cookie";

/**
 * Makes an API query. Retrieves authToken from context (server) or cookies (client).
 *
 * @param {Function|Object|string} fetchFn - API fetch function or request object
 * @param {Readonly<import("react-router").RouterContextProvider> | null} [context]
 *   React Router context, on the server
 * @param {AbortSignal} [signal]
 * @returns {Promise<any>} API response promise
 */
export async function queryApi(fetchFn, context = null, signal) {
  let authToken = null;

  if (context) {
    const { auth } = context.get(routerContext) ?? {};
    authToken = auth?.authToken;
  } else if (typeof window !== "undefined") {
    authToken = cookie.get("authToken");
  }

  const client = new ApiClient(authToken);

  if (signal && fetchFn?.endpoint) {
    return client.call({
      ...fetchFn,
      options: { ...fetchFn.options, signal }
    });
  }

  return client.call(fetchFn);
}
