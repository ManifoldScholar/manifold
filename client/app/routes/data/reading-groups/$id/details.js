import { readingGroupsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

// A reading group, by id or invitation code
export const loader = resourceLoader(({ params }) =>
  readingGroupsAPI.show(params.id)
);
