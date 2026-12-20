import { projectCollectionsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    update: ({ data: { id, ...changes } }) =>
      projectCollectionsAPI.update(id, changes),
    updateCollectionProject: ({ data }) =>
      projectCollectionsAPI.updateCollectionProject(
        data.projectCollectionId,
        data.id,
        { attributes: data.attributes }
      )
  },
  { requireAuth: true }
);
