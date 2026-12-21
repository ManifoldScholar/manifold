export default function readingGroupFilters({ snapshotState = false } = {}) {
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
        labelKey: "filters.labels.by_privacy",
        name: "privacy",
        value: "",
        options: [
          { labelKey: "filters.options.all_reading_groups", value: "" },
          { labelKey: "filters.options.public_groups", value: "public" },
          { labelKey: "filters.options.private_groups", value: "private" },
          { labelKey: "filters.options.anonymous_groups", value: "anonymous" }
        ]
      },
      {
        labelKey: "filters.labels.with_flags",
        name: "flags",
        value: "",
        options: [
          { labelKey: "filters.options.with_and_without_flags", value: "" },
          {
            labelKey: "filters.options.with_flagged_annotations",
            value: "true"
          }
        ]
      },
      {
        labelKey: "filters.labels.sort_results",
        name: "sort_order",
        value: "created_at_desc",
        options: [
          {
            labelKey: "filters.sort_options.alphabetical",
            value: "name_asc"
          },
          {
            labelKey: "filters.sort_options.reverse_alpha",
            value: "name_desc"
          },
          {
            labelKey: "filters.options.newest_first",
            value: "created_at_desc"
          },
          { labelKey: "filters.options.oldest_first", value: "created_at_asc" }
        ]
      }
    ]
  };
}
