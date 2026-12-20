import { useTranslation } from "react-i18next";
import { projectsAPI, journalsAPI } from "api";
import { routerContext } from "app/contexts";
import Authorization from "helpers/authorization";
import loadParallelLists from "lib/react-router/loaders/loadParallelLists";
import loadAnalytics from "lib/react-router/loaders/loadAnalytics";
import AdminDashboard from "components/backend/dashboard";
import {
  readDashboardList,
  PROJECT_FILTER_PARAMS,
  JOURNAL_FILTER_PARAMS
} from "components/backend/dashboard/parts/listParams";
import HeadContent from "components/global/HeadContent";

export const loader = async ({ url, context }) => {
  const projects = readDashboardList(url, "projects", PROJECT_FILTER_PARAMS, {
    withUpdateAbility: true
  });
  const journals = readDashboardList(url, "journals", JOURNAL_FILTER_PARAMS, {
    withUpdateOrIssueUpdateAbility: true
  });
  const { auth } = context.get(routerContext) ?? {};
  const canSeeAnalytics = new Authorization().authorizeAbility({
    currentUser: auth?.user ?? null,
    entity: "statistics",
    ability: "read"
  });

  const [lists, analytics] = await Promise.all([
    loadParallelLists({
      context,
      fetchFns: {
        projects: () =>
          projectsAPI.index(projects.filters, projects.pagination),
        journals: () => journalsAPI.index(journals.filters, journals.pagination)
      }
    }),
    canSeeAnalytics
      ? loadAnalytics({ url, context, report: "global", statistics: true })
      : null
  ]);
  return { ...lists, analytics };
};

export default function DashboardRoute({ loaderData }) {
  const { t } = useTranslation();

  return (
    <>
      <HeadContent
        title={`${t("titles.dashboard")} | ${t("common.admin")}`}
        appendDefaultTitle
      />
      <AdminDashboard {...loaderData} />
    </>
  );
}
