const AUTH_TOKEN_MAX_AGE = 90 * 24 * 60 * 60;

// Set-Cookie header for server-side logins. Mirrors what BrowserCookieHelper
// writes for client-side ones.
export function authTokenHeaders(authToken) {
  return {
    "Set-Cookie": `authToken=${authToken}; Path=/; Max-Age=${AUTH_TOKEN_MAX_AGE}; SameSite=Lax`
  };
}
