import { sectionDraftsAPI, sectionsAPI, sectionVersionsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    // The rest of the body is the change: { attributes, relationships }
    update: ({ data: { id, ...changes } }) => sectionsAPI.update(id, changes),
    destroy: ({ data }) => sectionsAPI.destroy(data.id),
    // Sent first in case only the browser has it: the API keeps what it discards
    discardDraft: ({ data }) => [
      sectionDraftsAPI.update(data.id, { body: data.body }),
      sectionDraftsAPI.destroy(data.id)
    ],
    restoreVersion: ({ data }) =>
      sectionVersionsAPI.restore(data.id, data.versionId, data.unsavedBody)
  },
  { requireAuth: true }
);
