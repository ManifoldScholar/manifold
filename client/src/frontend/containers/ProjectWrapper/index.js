import { useLocation, useParams, Navigate, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useFetch, useFromStore } from "hooks";
import { projectsAPI } from "api";
import CheckFrontendMode from "global/containers/CheckFrontendMode";
import EventTracker, { EVENTS } from "global/components/EventTracker";
import { getJournalBreadcrumbs } from "./helpers";
import lh from "helpers/linkHandler";

// Legacy paths that now live elsewhere; `:id` matches them before NotFound can.
const REDIRECT_IDS = ["all", "project-collections", "project-collection"];

function getRedirectPath(id, pathname) {
  if (id === "all") return lh.link("frontendProjectsAll");

  const slug = pathname.split("/")[3];
  return slug
    ? lh.link("frontendProjectCollection", slug)
    : lh.link("frontendProjectCollections");
}

export default function ProjectWrapper() {
  const { id } = useParams();
  const isRedirect = REDIRECT_IDS.includes(id);
  const { data: project } = useFetch({
    request: [projectsAPI.show, id],
    condition: !isRedirect
  });
  const location = useLocation();
  const isHomePage = location.pathname === `/projects/${id}`;
  const settings = useFromStore({ requestKey: "settings", action: "select" });
  const libraryDisabled = settings?.attributes?.general?.libraryDisabled;

  const { t } = useTranslation();

  const journalBreadcrumbs = project?.attributes?.isJournalIssue
    ? getJournalBreadcrumbs(project, t, libraryDisabled)
    : null;

  if (isRedirect)
    return (
      <Navigate
        to={{
          pathname: getRedirectPath(id, location.pathname),
          search: location.search
        }}
        replace
      />
    );

  return (
    <>
      {project && (
        <EventTracker event={EVENTS.VIEW_RESOURCE} resource={project} />
      )}
      <CheckFrontendMode
        debugLabel="ProjectWrapper"
        project={project}
        isProjectHomePage={isHomePage}
      />
      <Outlet
        context={{
          project,
          journalBreadcrumbs
        }}
      />
    </>
  );
}

ProjectWrapper.displayName = "Frontend.Containers.ProjectWrapper";
