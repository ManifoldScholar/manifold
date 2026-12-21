export default function entitlementFilters({ snapshotState = false } = {}) {
  return {
    config: {
      snapshotState
    },
    params: [
      {
        labelKey: "search.placeholder_email",
        name: "keyword",
        as: "email",
        value: ""
      },
      {
        labelKey: "filters.labels.sort_results",
        name: "order",
        value: "default",
        options: [
          { labelKey: "filters.options.by_creation_date", value: "default" },
          {
            labelKey: "filters.options.by_latest_expiration",
            value: "expires_on_desc"
          },
          {
            labelKey: "filters.options.by_soonest_expiration",
            value: "expires_on_asc"
          }
        ]
      }
    ]
  };
}
