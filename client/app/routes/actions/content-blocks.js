import { contentBlocksAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    create: ({ data }) => contentBlocksAPI.create(data.projectId, data.block),
    update: ({ data: { id, ...changes } }) =>
      contentBlocksAPI.update(id, changes),
    destroy: ({ data }) => contentBlocksAPI.destroy(data.id)
  },
  { requireAuth: true }
);
