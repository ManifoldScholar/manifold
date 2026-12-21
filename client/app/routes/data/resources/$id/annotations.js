import { resourcesAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ query, params }) =>
  resourcesAPI.annotations(params.id, query.filters, query.pagination)
);
