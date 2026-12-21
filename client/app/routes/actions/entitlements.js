import { entitlementsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  { destroy: ({ data }) => entitlementsAPI.destroy(data.id) },
  { requireAuth: true }
);
