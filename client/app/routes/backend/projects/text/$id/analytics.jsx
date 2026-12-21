import { useOutletContext } from "react-router";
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
    report: "text",
    params: { record_type: "Text", record_id: params.id }
  });

export default function TextAnalytics({ loaderData }) {
  const text = useOutletContext();

  const {
    analytics,
    updateAnalyticsRange,
    analyticsStartDate,
    analyticsEndDate
  } = useAnalyticsReport(loaderData);

  return (
    <Grid columns={3}>
      {analytics && (
        <>
          <RangePicker
            onNewRangeSelected={updateAnalyticsRange}
            initialStart={analyticsStartDate}
            initialEnd={analyticsEndDate}
            className="analytics-grid__item--100"
          />
          <AnalyticsFactory
            view="Visitors"
            report="daily_visitors"
            data={analytics}
          />
          <AnalyticsFactory
            view="Annotations"
            report="annotations"
            data={analytics}
          />
          <AnalyticsFactory
            view="Highlights"
            report="annotations"
            data={analytics}
          />
          <AnalyticsFactory
            view="ShareClicks"
            report="shares"
            data={analytics}
          />
          <AnalyticsFactory
            view="Citations"
            report="citations"
            data={analytics}
          />
          <AnalyticsFactory
            view="TextSectionViews"
            report="text_section_views"
            text={text}
            data={analytics}
          />
        </>
      )}
    </Grid>
  );
}
