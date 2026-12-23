import { sectionVersionsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

export const loader = resourceLoader(({ params }) =>
  sectionVersionsAPI.index(params.sectionId)
);
