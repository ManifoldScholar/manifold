import { textCategoriesAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    // The rest of the body is the change: { attributes, relationships }
    update: ({ data: { id, ...changes } }) =>
      textCategoriesAPI.update(id, changes),
    destroy: ({ data }) => textCategoriesAPI.destroy(data.id)
  },
  { requireAuth: true }
);
