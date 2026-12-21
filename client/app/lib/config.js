/**
 * URLs that vary by deployment. The server reads them from the environment when
 * it starts, and root.jsx passes the public ones to the browser, so a single
 * build can be configured at runtime. Never read them from `import.meta.env`,
 * which Vite replaces with a fixed value at build time.
 */
const BROWSER_KEY = "__MANIFOLD_CONFIG__";

function readEnvironment() {
  const {
    DOMAIN,
    SSL_ENABLED,
    CLIENT_URL,
    CLIENT_BROWSER_API_URL,
    CLIENT_SERVER_API_URL
  } = process.env;

  const secure = /^(true|1)$/i.test(SSL_ENABLED ?? "");
  const fallback = `${secure ? "https" : "http"}://${DOMAIN}`;

  return {
    public: {
      clientUrl: CLIENT_URL || fallback,
      apiUrl: CLIENT_BROWSER_API_URL || fallback
    },
    serverApiUrl: CLIENT_SERVER_API_URL || fallback
  };
}

const environment = import.meta.env.SSR ? readEnvironment() : null;

const publicConfig = import.meta.env.SSR
  ? environment.public
  : window[BROWSER_KEY];

/** The URL this client is served from. */
export const clientUrl = publicConfig.clientUrl;

/** The API's public URL, for links and browser requests. */
export const apiUrl = publicConfig.apiUrl;

/** The URL to send API requests to from the current environment. */
export const apiRequestUrl = import.meta.env.SSR
  ? environment.serverApiUrl
  : apiUrl;

/** An inline script that makes the public values available to the browser. */
export const browserConfigScript = `window.${BROWSER_KEY}=${JSON.stringify(
  publicConfig
).replace(/</g, "\\u003c")}`;
