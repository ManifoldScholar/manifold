import { searchResultsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ query }) =>
  searchResultsAPI.index(query.query)
);
