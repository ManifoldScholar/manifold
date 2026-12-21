import { subDays } from "date-fns";
import { analyticReportsAPI, statisticsAPI, queryApi } from "api";

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function formatAnalyticsDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(value) {
  const match = DATE.exec(value ?? "");
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  return new Date(year, month - 1, day);
}

/**
 * The date range of an analytics page, from its `start` and `end` search
 * params. Defaults to the last 30 days.
 */
export function readAnalyticsRange(searchParams) {
  const endDate = parseDate(searchParams.get("end")) ?? new Date();
  const startDate =
    parseDate(searchParams.get("start")) ?? subDays(endDate, 30);
  return { startDate, endDate };
}

/**
 * Loads an analytics report for the range and page (`page`) in the URL, and
 * the site statistics when `statistics` is true. A failed request leaves its
 * part null rather than failing the page.
 */
export default async function loadAnalytics({
  url,
  context,
  report,
  params = {},
  statistics = false
}) {
  const { startDate, endDate } = readAnalyticsRange(url.searchParams);
  const page = parseInt(url.searchParams.get("page"), 10);

  const [reportResult, statisticsResult] = await Promise.allSettled([
    queryApi(
      analyticReportsAPI.index({
        ...params,
        ...(page > 1 ? { page: { number: page } } : {}),
        reportType: report,
        startDate: formatAnalyticsDate(startDate),
        endDate: formatAnalyticsDate(endDate)
      }),
      context
    ),
    statistics ? queryApi(statisticsAPI.show(), context) : null
  ]);

  return {
    analytics:
      reportResult.status === "fulfilled" ? reportResult.value?.data : null,
    analyticsMeta:
      reportResult.status === "fulfilled" ? reportResult.value?.meta : null,
    statistics:
      statisticsResult.status === "fulfilled"
        ? (statisticsResult.value?.data ?? null)
        : null
  };
}
