import { readingGroupsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  { destroy: ({ data }) => readingGroupsAPI.destroy(data.id) },
  { requireAuth: true }
);
