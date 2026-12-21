const ROLES = ["admin", "editor", "project_creator", "marketeer", "reader"];

export default function userFilters({ snapshotState = false } = {}) {
  const roleOptions = ROLES.map(role => ({
    labelKey: `filters.options.role_${role}`,
    value: role
  }));
  roleOptions.unshift({ labelKey: "filters.options.all_roles", value: "" });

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
        labelKey: "filters.labels.by_role",
        name: "role_name",
        options: roleOptions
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
