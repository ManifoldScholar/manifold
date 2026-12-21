import { useCallback, useEffect, useRef } from "react";
import {
  useFetcher,
  type FetcherSubmitOptions,
  type SubmitTarget
} from "react-router";
import type { ApiError } from "lib/react-router/types";

export class ActionError extends Error {
  status?: number;
  body: { errors: ApiError[] };

  constructor(errors: ApiError[], status?: number) {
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
interface QueuedSubmission {
  body: SubmitTarget;
  resolve: (value: unknown) => void;
  reject: (error: ActionError) => void;
}

type ActionData = { errors?: ApiError[]; status?: number } & Record<
  string,
  unknown
>;

export default function useActionSubmit(
  action?: string,
  { revalidate = true }: { revalidate?: boolean } = {}
) {
  const { submit: fetcherSubmit, state, data } = useFetcher<ActionData>();
  const queue = useRef<QueuedSubmission[]>([]);
  const inFlight = useRef<QueuedSubmission | null>(null);

  const options = useRef<FetcherSubmitOptions>({});
  options.current = {
    method: "post",
    encType: "application/json",
    ...(action ? { action } : {}),
    ...(revalidate ? {} : { defaultShouldRevalidate: false })
  };

  const startNext = useCallback(() => {
    if (inFlight.current || !queue.current.length) return;
    const next = queue.current.shift()!;
    inFlight.current = next;
    fetcherSubmit(next.body, options.current);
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- callers know their action's result
    (intent: string, payload: Record<string, unknown> = {}): Promise<any> =>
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
