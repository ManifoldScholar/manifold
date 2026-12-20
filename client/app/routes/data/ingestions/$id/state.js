import { ingestionsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ params }) =>
  ingestionsAPI.show(params.id)
);
