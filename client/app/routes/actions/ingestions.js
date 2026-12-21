import { ingestionsAPI } from "api";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction(
  {
    process: ({ data }) => ingestionsAPI.process(data.id),
    reset: ({ data }) => ingestionsAPI.reset(data.id)
  },
  { requireAuth: true }
);
