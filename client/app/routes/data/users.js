import { usersAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ query }) =>
  usersAPI.index(query.filters, query.pagination)
);
