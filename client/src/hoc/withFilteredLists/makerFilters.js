export default function makerFilters({ snapshotState = false } = {}) {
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
        value: "last_name",
        options: [
          {
            labelKey: "filters.options.alphabetical_by_first_name",
            value: "first_name"
          },
          {
            labelKey: "filters.options.alphabetical_by_last_name",
            value: "last_name"
          }
        ]
      }
    ]
  };
}
