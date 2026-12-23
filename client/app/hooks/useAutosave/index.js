import { useCallback, useEffect, useRef, useState } from "react";
import { queryApi, sectionDraftsAPI } from "api";
import { clearDeviceDraft, writeDeviceDraft } from "./deviceDraft";

// How long a pause in typing lasts before a save, and how often to save while
// typing goes on. The interval also retries saves that failed.
export const PAUSE = 2000;
export const INTERVAL = 15000;

/**
 * Saves a section's text as a draft while it's being edited, without changing
 * what readers see.
 *
 * Each change is written to the browser at once, and to the API after a pause
 * and at an interval. The browser's copy is removed once the API confirms it
 * has the same text.
 *
 * `body` is the unsaved text, or undefined when there is none. `savedBody` is the
 * section's own, and `baseBodyHash` identifies it. `confirmedBody` is the draft
 * the API already has, if any. `onInterrupted` is called if the section is
 * reloaded while there's text that wasn't part of the save; the browser still
 * has that text, so opening the editor again recovers it.
 *
 * Returns `status`, one of:
 *   null        nothing to save
 *   "unsaved"   changed since the last save
 *   "saving"
 *   "saved"     the API has this text as a draft
 *   "device"    the API couldn't be reached; the browser has it
 *   "failed"    neither the API nor the browser has it
 * and `stop`, which pauses autosaving and resolves when no save is in flight,
 * and `resume`.
 *
 * This calls the API itself rather than submitting to a route action. A
 * submission that can't reach the server replaces the page with an error
 * screen, and losing the connection is what autosave is for.
 */
export default function useAutosave({
  userId,
  sectionId,
  body,
  savedBody,
  baseBodyHash,
  confirmedBody,
  onInterrupted
}) {
  const [status, setStatus] = useState(null);

  const latest = useRef(body);
  const base = useRef(baseBodyHash);
  const confirmed = useRef(confirmedBody);
  const onDevice = useRef(true);
  const stopped = useRef(false);
  const inFlight = useRef(null);

  const save = useCallback(() => {
    if (stopped.current || inFlight.current) return;
    const sent = latest.current;
    if (sent === undefined || sent === confirmed.current) return;

    setStatus("saving");
    inFlight.current = queryApi(
      sectionDraftsAPI.update(sectionId, {
        body: sent,
        baseBodyHash: base.current
      })
    )
      .then(
        () => {
          confirmed.current = sent;
          if (latest.current !== sent) return "unsaved";
          clearDeviceDraft(userId, sectionId);
          return "saved";
        },
        () => (onDevice.current ? "device" : "failed")
      )
      .then(result => {
        inFlight.current = null;
        if (latest.current !== undefined) setStatus(result);
      });
  }, [userId, sectionId]);

  useEffect(() => {
    const previous = latest.current;
    const reloaded = base.current !== baseBodyHash;
    latest.current = body;
    base.current = baseBodyHash;
    if (stopped.current) return;

    if (body === undefined) {
      setStatus(null);
      if (previous === undefined) return;
      if (reloaded && previous !== savedBody) return onInterrupted();
      // The text was saved, or changed back to what was. Either way the draft is
      // spent, including one that a save still in flight is about to create.
      clearDeviceDraft(userId, sectionId);
      confirmed.current = undefined;
      Promise.resolve(inFlight.current)
        .then(() => {
          if (latest.current === undefined && !stopped.current)
            return queryApi(sectionDraftsAPI.destroy(sectionId));
        })
        .catch(() => {});
      return;
    }

    if (body === confirmed.current) {
      clearDeviceDraft(userId, sectionId);
      setStatus("saved");
      return;
    }

    onDevice.current = writeDeviceDraft(userId, sectionId, {
      body,
      baseBodyHash
    });
    setStatus(current => (current === "saving" ? current : "unsaved"));
    const pause = setTimeout(save, PAUSE);
    return () => clearTimeout(pause);
  }, [userId, sectionId, body, baseBodyHash, save]); // eslint-disable-line react-hooks/exhaustive-deps -- savedBody changes with its hash; the callback needn't be stable

  useEffect(() => {
    const interval = setInterval(save, INTERVAL);
    window.addEventListener("online", save);
    return () => {
      clearInterval(interval);
      window.removeEventListener("online", save);
    };
  }, [save]);

  const stop = useCallback(() => {
    stopped.current = true;
    return Promise.resolve(inFlight.current);
  }, []);

  const resume = useCallback(() => {
    stopped.current = false;
    save();
  }, [save]);

  return { status, stop, resume };
}
