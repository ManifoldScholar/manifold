export default function userGroupFilters({ snapshotState = false } = {}) {
  return {
    config: {
      snapshotState
    },
    params: [
      {
        labelKey: "search.placeholder",
        name: "keyword",
        value: ""
      },
      {
        labelKey: "filters.labels.sort_results",
        name: "order",
        value: "name",
        options: [
          { labelKey: "filters.options.alphabetical_by_name", value: "name" },
          {
            labelKey: "filters.options.newest_first",
            value: "created_at DESC"
          },
          { labelKey: "filters.options.oldest_first", value: "created_at ASC" }
        ]
      }
    ]
  };
}
