import { Trans } from "react-i18next";
import {
  AnalyticsFactory,
  Grid,
  RangePicker
} from "components/backend/analytics";
import PageHeader from "components/backend/layout/PageHeader";
import useAnalyticsReport from "hooks/useAnalyticsReport";
import loadAnalytics from "lib/react-router/loaders/loadAnalytics";
import { Link } from "react-router";

export const loader = ({ url, context }) =>
  loadAnalytics({ url, context, report: "top_projects" });

export default function AnalyticsProjectsContainer({ loaderData }) {
  const {
    analytics,
    analyticsPagination,
    analyticsPaginationClickHandler,
    updateAnalyticsRange,
    analyticsStartDate,
    analyticsEndDate
  } = useAnalyticsReport(loaderData);

  return (
    <>
      <PageHeader
        type="analytics"
        title={
          <Trans
            i18nKey="analytics.top_projects_header"
            components={[<Link to="/backend/analytics" />]}
          />
        }
      />
      <Grid columns={4}>
        {analytics && (
          <>
            <RangePicker
              onNewRangeSelected={updateAnalyticsRange}
              initialStart={analyticsStartDate}
              initialEnd={analyticsEndDate}
              className="analytics-grid__item--100"
            />
            <AnalyticsFactory
              view="TopProjects"
              report="project_views"
              data={analytics}
              pagination={analyticsPagination}
              paginationClickHandler={analyticsPaginationClickHandler}
              width={100}
            />
          </>
        )}
      </Grid>
    </>
  );
}
