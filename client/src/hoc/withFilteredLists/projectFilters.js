export default function projectFilters({ snapshotState = false } = {}) {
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
          { labelKey: "filters.options.all_projects", value: "" },
          { labelKey: "filters.options.only_draft_projects", value: "true" },
          {
            labelKey: "filters.options.only_published_projects",
            value: "false"
          }
        ]
      },
      {
        labelKey: "filters.labels.by_creator",
        name: "with_creator_role",
        value: "",
        options: [
          { labelKey: "filters.options.created_by_anyone", value: "" },
          { labelKey: "filters.options.created_by_me", value: "true" }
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
            labelKey: "filters.options.newest_projects_first",
            value: "created_at DESC"
          },
          {
            labelKey: "filters.options.oldest_projects_first",
            value: "created_at ASC"
          },
          {
            labelKey: "filters.options.most_recently_published",
            value: "publication_date DESC"
          }
        ]
      }
    ]
  };
}
