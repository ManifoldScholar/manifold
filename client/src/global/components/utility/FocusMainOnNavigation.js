import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import locationHelper from "helpers/location";

const MAIN_SELECTOR = "#skip-to-main";
const MAX_WAIT_MS = 10000;

const focusIsLost = () => {
  const el = document.activeElement;
  return !el || el === document.body || !el.isConnected;
};

const findLoadedMain = () => {
  const main = document.querySelector(MAIN_SELECTOR);
  if (!main || main.textContent.trim() === "") return null;
  return main;
};

/*
 * After a client-side route change, move focus to the main landmark after
 * the page renders content. Only move focus if it was actually lost.
 */
export default function FocusMainOnNavigation() {
  const location = useLocation();
  const prevLocationRef = useRef(location);

  useEffect(() => {
    const prevLocation = prevLocationRef.current;
    prevLocationRef.current = location;

    if (!__BROWSER__) return undefined;
    if (location.pathname === prevLocation.pathname) return undefined;
    if (!locationHelper.triggersScrollToTop(location, prevLocation))
      return undefined;

    let observer = null;
    let timeout = null;

    const cleanup = () => {
      if (observer) observer.disconnect();
      if (timeout) clearTimeout(timeout);
      observer = null;
      timeout = null;
    };

    const tryFocus = () => {
      if (!focusIsLost()) {
        cleanup();
        return true;
      }
      const main = findLoadedMain();
      if (!main) return false;
      cleanup();
      main.focus({ preventScroll: true });
      return true;
    };

    // Defer the first check: the Manifold app container blurs the active
    // element in its own location effect, which runs after this one.
    let deferred = setTimeout(() => {
      deferred = null;
      if (tryFocus()) return;
      observer = new MutationObserver(tryFocus);
      observer.observe(document.body, { childList: true, subtree: true });
      timeout = setTimeout(cleanup, MAX_WAIT_MS);
    }, 0);

    return () => {
      if (deferred) clearTimeout(deferred);
      cleanup();
    };
  }, [location]);

  return null;
}
