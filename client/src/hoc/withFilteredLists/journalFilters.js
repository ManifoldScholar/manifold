export default function journalFilters({ snapshotState = false } = {}) {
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
        labelKey: "filters.labels.by_draft",
        name: "draft",
        value: "",
        options: [
          { labelKey: "filters.options.all_journals", value: "" },
          { labelKey: "filters.options.only_draft_journals", value: "true" },
          {
            labelKey: "filters.options.only_published_journals",
            value: "false"
          }
        ]
      },
      {
        labelKey: "filters.labels.sort_results",
        name: "order",
        value: "updated_at DESC",
        options: [
          {
            labelKey: "filters.options.most_recently_updated",
            value: "updated_at ASC"
          },
          {
            labelKey: "filters.options.alphabetical_by_title",
            value: "sort_title ASC"
          },
          {
            labelKey: "filters.options.newest_journals_first",
            value: "created_at DESC"
          },
          {
            labelKey: "filters.options.oldest_journals_first",
            value: "created_at ASC"
          }
        ]
      }
    ]
  };
}
