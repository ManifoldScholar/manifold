import {
  AnalyticsFactory,
  Grid,
  RangePicker
} from "components/backend/analytics";
import useAnalyticsReport from "hooks/useAnalyticsReport";
import loadAnalytics from "lib/react-router/loaders/loadAnalytics";

export const loader = ({ url, context, params }) =>
  loadAnalytics({
    url,
    context,
    report: "project",
    params: { record_type: "Project", record_id: params.id }
  });

export default function ProjectAnalytics({ loaderData }) {
  const {
    analytics,
    updateAnalyticsRange,
    analyticsStartDate,
    analyticsEndDate,
    analyticsRangeInWords
  } = useAnalyticsReport(loaderData);

  return (
    <Grid columns={4}>
      {analytics && (
        <>
          <RangePicker
            onNewRangeSelected={updateAnalyticsRange}
            initialStart={analyticsStartDate}
            initialEnd={analyticsEndDate}
            className="analytics-grid__item--100 range-picker--stacked"
          />
          <AnalyticsFactory
            view="Visitors"
            report="daily_visitors"
            additionalReport="unique_visitors"
            data={analytics}
            rangeInWords={analyticsRangeInWords}
          />
          <AnalyticsFactory
            view="Annotations"
            report="annotations"
            data={analytics}
            rangeInWords={analyticsRangeInWords}
          />
          <AnalyticsFactory
            view="Highlights"
            report="annotations"
            data={analytics}
            rangeInWords={analyticsRangeInWords}
          />
          <AnalyticsFactory
            view="Downloads"
            report="downloads"
            data={analytics}
            rangeInWords={analyticsRangeInWords}
          />
          <AnalyticsFactory
            view="NewCollectors"
            report="favorites_this_period"
            data={analytics}
            rangeInWords={analyticsRangeInWords}
          />
          <AnalyticsFactory
            view="AllCollectors"
            report="total_favorites"
            data={analytics}
          />
        </>
      )}
    </Grid>
  );
}
