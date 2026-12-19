import { Outlet, redirect } from "react-router";
import { projectsAPI } from "api";
import loadEntity from "lib/react-router/loaders/loadEntity";
import ProjectAuthorizationErrorNotice from "components/frontend/project/AuthorizationErrorNotice";

// Legacy paths that `$id` would otherwise match as project slugs. Legacy
// project collection detail paths have their own routes alongside this one.
const LEGACY_PATHS = {
  all: "/projects",
  "project-collections": "/project-collections",
  "project-collection": "/project-collections"
};

export const loader = async ({ params, context, url }) => {
  const redirectPath = LEGACY_PATHS[params.id];
  if (redirectPath) throw redirect(`${redirectPath}${url.search}`);

  const fetchFn = () => projectsAPI.show(params.id);
  return loadEntity({ context, fetchFn, url });
};

export default function ProjectWrapperRoute({ loaderData: project }) {
  return (
    <>
      <ProjectAuthorizationErrorNotice />
      <Outlet context={project} />
    </>
  );
}
