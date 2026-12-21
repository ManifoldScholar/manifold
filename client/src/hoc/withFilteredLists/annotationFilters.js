export default function annotationFilters({
  snapshotState = false,
  includePrivacy = true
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
      ...(includePrivacy
        ? [
            {
              labelKey: "filters.labels.by_privacy",
              name: "privacy",
              value: "",
              options: [
                { labelKey: "filters.options.all_annotations", value: "" },
                {
                  labelKey: "filters.options.public_annotations",
                  value: "public"
                },
                {
                  labelKey: "filters.options.private_annotations",
                  value: "private"
                }
              ]
            }
          ]
        : []),
      {
        labelKey: "filters.labels.with_flags",
        name: "flags",
        value: "",
        options: [
          { labelKey: "filters.options.with_and_without_flags", value: "" },
          { labelKey: "filters.options.with_flags", value: "true" }
        ]
      },
      {
        labelKey: "filters.labels.sort_results",
        name: "order",
        value: "created_at DESC",
        options: [
          {
            labelKey: "filters.options.newest_first",
            value: "created_at DESC"
          },
          { labelKey: "filters.options.oldest_first", value: "created_at ASC" },
          { labelKey: "filters.options.by_creator", value: "created_by" }
        ]
      }
    ]
  };
}
