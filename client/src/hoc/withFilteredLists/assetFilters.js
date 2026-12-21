export default function assetFilters({ snapshotState = false } = {}) {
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
        labelKey: "filters.labels.by_format",
        name: "format",
        value: "",
        options: [
          { labelKey: "filters.options.all_assets", value: "" },
          { labelKey: "filters.options.images", value: "image" },
          { labelKey: "filters.options.videos", value: "video" },
          { labelKey: "filters.options.pdfs", value: "pdf" }
        ]
      },
      {
        labelKey: "filters.labels.sort_results",
        name: "order",
        value: "updated_at DESC",
        options: [
          {
            labelKey: "filters.options.by_recently_updated",
            value: "updated_at DESC"
          },
          { labelKey: "filters.options.by_name", value: "name" },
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
