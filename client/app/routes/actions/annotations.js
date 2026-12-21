import { annotationsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    create: ({ data }) =>
      annotationsAPI.create(data.sectionId, data.attributes, data.notation),
    update: ({ data }) => annotationsAPI.update(data.id, data.attributes),
    destroy: ({ data }) => annotationsAPI.destroy(data.id),
    resolveFlags: ({ data }) => annotationsAPI.resolveAllFlags(data.id)
  },
  { requireAuth: true }
);
