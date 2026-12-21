function defaultParams({ snapshotState = false } = {}) {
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
        labelKey: "filters.labels.by_tag",
        name: "tag",
        options: []
      },
      {
        labelKey: "filters.labels.by_kind",
        name: "kind",
        options: []
      },
      {
        hidden: true,
        labelKey: "glossary.resource_collection_title_case_one",
        name: "resourceCollection",
        value: ""
      },
      {
        labelKey: "filters.labels.sort_results",
        name: "order",
        value: "",
        options: [
          { labelKey: "filters.options.alphabetical_by_title", value: "" },
          {
            labelKey: "filters.options.newest_resources_first",
            value: "created_at DESC"
          }
        ]
      }
    ]
  };
}

function dynamicParams(searchProps, project) {
  if (!project) return searchProps;

  const tagFilterOptions = () => {
    const tags = project.attributes.resourceTags || [];
    const options = tags.map(t => ({ label: t, value: t }));
    options.unshift({ labelKey: "filters.show_all", value: "" });
    return options;
  };

  const kindFilterOptions = () => {
    const tags = project.attributes.resourceKinds || [];
    const options = tags.map(k => ({
      labelKey: `resources.new.${k}`,
      value: k
    }));
    options.unshift({ labelKey: "filters.show_all", value: "" });
    return options;
  };

  const searchParams = () => {
    const { params } = searchProps;
    const tag = params.find(p => p.name === "tag");
    tag.options = tagFilterOptions();
    const kind = params.find(p => p.name === "kind");
    kind.options = kindFilterOptions();
    return params;
  };

  return { ...searchProps, params: searchParams() };
}

export default {
  defaultParams,
  dynamicParams
};
