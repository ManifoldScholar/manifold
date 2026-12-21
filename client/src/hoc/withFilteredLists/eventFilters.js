const EVENT_TYPES = ["project_created", "text_added", "resource_added"];

export default function eventFilters({ snapshotState = false } = {}) {
  const eventOptions = EVENT_TYPES.map(type => ({
    labelKey: `events.${type}`,
    value: type
  }));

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
        labelKey: "filters.labels.by_type",
        name: "type",
        options: eventOptions
      }
    ]
  };
}
