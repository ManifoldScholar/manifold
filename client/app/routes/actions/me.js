import { meAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    update: ({ data }) => meAPI.update(data.attributes),
    destroy: () => meAPI.destroy()
  },
  { requireAuth: true }
);
