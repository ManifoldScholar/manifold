import { actionCalloutsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    update: ({ data: { id, ...changes } }) =>
      actionCalloutsAPI.update(id, changes),
    destroy: ({ data }) => actionCalloutsAPI.destroy(data.id)
  },
  { requireAuth: true }
);
