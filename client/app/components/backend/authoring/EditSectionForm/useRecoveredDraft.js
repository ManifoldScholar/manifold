import { useEffect, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "usehooks-ts";
import { readDeviceDraft } from "hooks/useAutosave/deviceDraft";

const recover = (section, { body, baseBodyHash, savedAt }, onServer) =>
  typeof body !== "string" || body === section.attributes.body
    ? null
    : {
        body,
        savedAt,
        onServer,
        // Someone has saved the section since this text was written
        outdated: !!baseBodyHash && baseBodyHash !== section.attributes.bodyHash
      };

/**
 * Finds text for a section that was autosaved but never saved, or null.
 *
 * Text in this browser wins over the API's draft: it's only there if the API
 * never confirmed it. If the draft was the newer of the two after all, the API
 * keeps it as a version when this replaces it.
 */
export default function useRecoveredDraft({ section, draft, userId }) {
  const [recovered, setRecovered] = useState(() =>
    draft
      ? recover(
          section,
          { ...draft.attributes, savedAt: draft.attributes.updatedAt },
          true
        )
      : null
  );

  // After hydration, since the server can't see what this browser holds
  useIsomorphicLayoutEffect(() => {
    const onDevice = readDeviceDraft(userId, section.id);
    const found = onDevice && recover(section, onDevice, false);
    if (found) setRecovered(found);
  }, []);

  // Once the section is saved, its own body is the one to show
  const { bodyHash } = section.attributes;
  const openedWith = useRef(bodyHash);
  useEffect(() => {
    if (openedWith.current !== bodyHash) setRecovered(null);
    openedWith.current = bodyHash;
  }, [bodyHash]);

  return recovered;
}
