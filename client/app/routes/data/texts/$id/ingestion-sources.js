import { ingestionSourcesAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ query, params }) =>
  ingestionSourcesAPI.index(params.id, query.filters, query.pagination)
);
