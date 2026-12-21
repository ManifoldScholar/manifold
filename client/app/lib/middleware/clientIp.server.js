import { AsyncLocalStorage } from "node:async_hooks";
import { setStoreGetter } from "helpers/ssrRequestContext";

const requestContext = new AsyncLocalStorage();
setStoreGetter(() => requestContext.getStore());

/**
 * Makes the visitor's IP address available to the API client, which forwards it
 * so the API doesn't attribute every server-rendered request to this server.
 * server.js sets the header when there is no proxy in front of it.
 */
export const clientIpMiddleware = ({ request }, next) =>
  requestContext.run(
    { clientIp: request.headers.get("x-forwarded-for") },
    next
  );
