import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import {
  intervalToDuration,
  formatDuration,
  startOfDay,
  endOfDay,
  sub
} from "date-fns";
import {
  formatAnalyticsDate,
  readAnalyticsRange
} from "lib/react-router/loaders/loadAnalytics";

/**
 * The view side of an analytics page whose loader uses `loadAnalytics`. The
 * date range and page live in the URL, so changing them reruns the loader.
 * Pass the loader's `{ analytics, analyticsMeta, statistics }`.
 */
export default function useAnalyticsReport({
  analytics = null,
  analyticsMeta = null,
  statistics = null
} = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { startDate, endDate } = readAnalyticsRange(searchParams);

  const startTime = startDate.getTime();
  const endTime = endDate.getTime();
  const analyticsRangeInWords = useMemo(
    () =>
      formatDuration(
        intervalToDuration({
          start: sub(startOfDay(startTime), { seconds: 1 }),
          end: endOfDay(endTime)
        }),
        { format: ["years", "months", "weeks", "days"], delimiter: ", " }
      ),
    [startTime, endTime]
  );

  const update = useCallback(
    changes =>
      setSearchParams(
        prev => {
          const next = new URLSearchParams(prev);
          Object.entries(changes).forEach(([key, value]) => {
            if (value === null) next.delete(key);
            else next.set(key, value);
          });
          return next;
        },
        { preventScrollReset: true }
      ),
    [setSearchParams]
  );

  const updateAnalyticsRange = useCallback(
    (start, end) =>
      update({
        start: formatAnalyticsDate(start),
        end: formatAnalyticsDate(end),
        page: null
      }),
    [update]
  );

  const analyticsPaginationClickHandler = useCallback(
    page => () => update({ page: page > 1 ? String(page) : null }),
    [update]
  );

  return {
    statistics,
    analytics,
    analyticsPagination: analyticsMeta?.pagination ?? null,
    updateAnalyticsRange,
    analyticsPaginationClickHandler,
    analyticsStartDate: startDate,
    analyticsEndDate: endDate,
    analyticsRangeInWords
  };
}
