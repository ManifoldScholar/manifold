import { commentsAPI } from "api";
import resourceLoader from "lib/react-router/loaders/resourceLoader";

// Comments on a subject (annotation, resource...), given as { type, id }
export const loader = resourceLoader(({ query }) =>
  commentsAPI.index(query.subject, {}, query.pagination)
);
