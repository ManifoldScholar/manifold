/**
 * Text that hasn't reached the server yet, kept in this browser. Keyed by user,
 * since people may share a computer.
 */
const keyFor = (userId, sectionId) =>
  `manifold:section-draft:${userId}:${sectionId}`;

/** Returns `{ body, baseBodyHash, savedAt }`, or null. */
export function readDeviceDraft(userId, sectionId) {
  try {
    const draft = JSON.parse(localStorage.getItem(keyFor(userId, sectionId)));
    return typeof draft?.body === "string" ? draft : null;
  } catch {
    return null;
  }
}

/** Returns false if the browser has no room, or doesn't allow storage. */
export function writeDeviceDraft(userId, sectionId, { body, baseBodyHash }) {
  try {
    localStorage.setItem(
      keyFor(userId, sectionId),
      JSON.stringify({ body, baseBodyHash, savedAt: new Date().toISOString() })
    );
    return true;
  } catch {
    return false;
  }
}

export function clearDeviceDraft(userId, sectionId) {
  try {
    localStorage.removeItem(keyFor(userId, sectionId));
  } catch {
    // Without storage there's nothing to clear
  }
}
