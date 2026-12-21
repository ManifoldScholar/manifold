import { readingGroupsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ query, params }) =>
  readingGroupsAPI.annotations(params.id, query.filters, query.pagination)
);
