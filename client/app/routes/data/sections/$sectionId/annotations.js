import { annotationsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ query, params }) =>
  annotationsAPI.forSection(params.sectionId, query.textId, query.filters)
);
