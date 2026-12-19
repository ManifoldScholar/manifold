import { redirect } from "react-router";

// Legacy path
export const loader = ({ params, url }) => {
  throw redirect(`/project-collections/${params.slug}${url.search}`);
};
