import { resourceCollectionsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ query, params }) =>
  resourceCollectionsAPI.collectionResources(
    params.id,
    query.filters,
    query.pagination
  )
);
