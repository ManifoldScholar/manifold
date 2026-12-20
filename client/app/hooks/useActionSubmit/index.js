import { useCallback, useEffect, useRef } from "react";
import { useFetcher } from "react-router";

export class ActionError extends Error {
  constructor(errors, status) {
    super(errors?.[0]?.detail ?? errors?.[0]?.title ?? "Request failed");
    this.name = "ActionError";
    this.status = status;
    // The shape the API client rejects with, for getApiErrorMessage and friends
    this.body = { errors };
  }
}

/**
 * Submits writes to a route action through a fetcher, for writes started by
 * code rather than by a form: deletes after a confirmation, drag-and-drop
 * reordering, toggles.
 *
 *   const { submit } = useActionSubmit();               // this route's action
 *   const { submit } = useActionSubmit("/actions/annotations");
 *
 *   await submit("destroy", { id });
 *
 * `submit(intent, data)` posts `{ intent, ...data }` as JSON and resolves once
 * React Router has reloaded the page's loaders, with what the action returned
 * (`{ success, result }` from `intentAction`). It rejects with an
 * `ActionError` when the action returns `{ errors }`. When the action
 * redirects, it resolves with `{ redirected: true }` as the navigation starts.
 *
 * Submissions made while one is in flight wait their turn rather than cancel
 * it, so quick toggles all reach the API, in order.
 *
 * Pass `{ revalidate: false }` for writes that change nothing the page shows,
 * so React Router leaves its loaders alone.
 */
export default function useActionSubmit(action, { revalidate = true } = {}) {
  const { submit: fetcherSubmit, state, data } = useFetcher();
  const queue = useRef([]);
  const inFlight = useRef(null);

  const options = useRef(null);
  options.current = {
    method: "post",
    encType: "application/json",
    ...(action ? { action } : {}),
    ...(revalidate ? {} : { defaultShouldRevalidate: false })
  };

  const startNext = useCallback(() => {
    if (inFlight.current || !queue.current.length) return;
    inFlight.current = queue.current.shift();
    fetcherSubmit(inFlight.current.body, options.current);
  }, [fetcherSubmit]);

  useEffect(() => {
    const current = inFlight.current;
    if (!current) return;
    // A fetcher whose action redirected loads without data while the router
    // follows the redirect; after a normal submission the data is present.
    const redirected = state === "loading" && data === undefined;
    if (state !== "idle" && !redirected) return;

    inFlight.current = null;
    if (redirected) current.resolve({ redirected: true });
    else if (data?.errors)
      current.reject(new ActionError(data.errors, data.status));
    else current.resolve(data);
    if (!redirected) startNext();
  }, [state, data, startNext]);

  const submit = useCallback(
    (intent, payload = {}) =>
      new Promise((resolve, reject) => {
        queue.current.push({
          body: { intent, ...payload },
          resolve,
          reject
        });
        startNext();
      }),
    [startNext]
  );

  return { submit, state, data, busy: state !== "idle" };
}
