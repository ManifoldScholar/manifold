import { subjectsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    create: ({ data }) => subjectsAPI.create(data.subject)
  },
  { requireAuth: true }
);
