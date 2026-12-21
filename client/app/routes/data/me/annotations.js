import { meAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ query }) =>
  meAPI.annotations(query.filters, query.pagination)
);
