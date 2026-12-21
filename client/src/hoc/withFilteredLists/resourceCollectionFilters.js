export default function resourceCollectionFilters({
  snapshotState = false
} = {}) {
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
        value: "title",
        options: [
          { labelKey: "filters.options.alphabetical_by_title", value: "title" }
        ]
      }
    ]
  };
}
