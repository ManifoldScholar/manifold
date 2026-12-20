import { ingestionsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

// Log messages written since `since`, an ISO timestamp
export const loader = resourceLoader(({ query, params }) =>
  ingestionsAPI.messages(params.id, query.since)
);
