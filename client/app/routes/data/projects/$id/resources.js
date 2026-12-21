import { projectsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ query, params }) =>
  projectsAPI.resources(params.id, query.filters, query.pagination)
);
