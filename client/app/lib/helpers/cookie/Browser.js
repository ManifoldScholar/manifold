import cookie from "js-cookie";

// SameSite keeps other sites from submitting the app's actions as the user. Not
// every browser defaults to it.
const DEFAULT_OPTIONS = { path: "/", expires: 90, sameSite: "Lax" };

export default class BrowserCookie {
  write(key, value, options = {}) {
    cookie.set(key, value, { ...DEFAULT_OPTIONS, ...options });
  }

  read(key) {
    return cookie.get(key);
  }

  remove(key, options = {}) {
    return cookie.remove(key, { ...DEFAULT_OPTIONS, ...options });
  }
}
