import { resourcesAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

/** The resource, for its `h5pEmbedUrl`: the address this user can see it at. */
export const loader = resourceLoader(({ params }) =>
  resourcesAPI.show(params.id)
);
