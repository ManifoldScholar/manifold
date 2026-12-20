import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router";
import { resourceCollectionsAPI, projectsAPI } from "api";
import { useListQueryParams, useNotifications } from "hooks";
import EntitiesList, {
  Search,
  ResourceRow
} from "components/backend/list/EntitiesList";
import { isNil } from "lodash-es";
import loadList from "lib/react-router/loaders/loadList";
import loadEntity from "lib/react-router/loaders/loadEntity";
import { INIT_FILTERS, dynamicSearchProps } from "./filters";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

const LIST_OPTIONS = {
  defaultFilters: INIT_FILTERS,
  defaultPagination: { page: 1, perPage: 5 }
};

export const loader = async ({ params, context, url }) => {
  // The parent layout already fetches the resource collection and provides
  // it via outlet context, but the project id isn't in the URL, so we have
  // to re-fetch here to look it up before we can hit projectsAPI.resources.
  const resourceCollection = await loadEntity({
    context,
    fetchFn: () => resourceCollectionsAPI.show(params.id),
    url
  });
  const projectId = resourceCollection.relationships.project.id;

  const [project, list] = await Promise.all([
    loadEntity({
      context,
      fetchFn: () => projectsAPI.show(projectId),
      url
    }),
    loadList({
      url,
      context,
      fetchFn: (filters, pagination) =>
        projectsAPI.resources(projectId, filters, pagination),
      options: LIST_OPTIONS
    })
  ]);

  return { ...list, projectId, project };
};

export const action = intentAction({
  addResource: ({ data, params }) =>
    resourceCollectionsAPI.addResource(params.id, data.resourceId),
  removeResource: ({ data, params }) =>
    resourceCollectionsAPI.removeResource(params.id, data.resourceId)
});

export default function ResourceCollectionResources({ loaderData }) {
  const { t } = useTranslation();
  const resourceCollection = useOutletContext();
  const { addNotification } = useNotifications();

  const { data: resources, meta, project } = loaderData;

  const { resources: collectionResources } =
    resourceCollection?.relationships ?? {};

  const { searchProps, filters, setFilters } = useListQueryParams({
    initSize: 5,
    initFilters: INIT_FILTERS,
    initSearchProps: dynamicSearchProps(project)
  });

  const { submit } = useActionSubmit();

  // Track membership locally so each switch reflects its own request, however
  // quickly several are toggled.
  const [memberIds, setMemberIds] = useState(
    () => new Set((collectionResources ?? []).map(r => r.id))
  );

  const setMembership = (id, isMember) =>
    setMemberIds(prev => {
      const next = new Set(prev);
      if (isMember) next.add(id);
      else next.delete(id);
      return next;
    });

  const addRemoveResource = async (event, resource) => {
    event.preventDefault();

    const isInCollection = memberIds.has(resource.id);
    setMembership(resource.id, !isInCollection);

    try {
      await submit(isInCollection ? "removeResource" : "addResource", {
        resourceId: resource.id
      });
    } catch (error) {
      // keep the optimistic update if desired state is already applied
      const alreadyApplied = error?.status === (isInCollection ? 404 : 409);

      if (!alreadyApplied) {
        setMembership(resource.id, isInCollection);
        addNotification({
          id: "RESOURCE_COLLECTION_UPDATE_ERROR",
          level: 2,
          heading: isInCollection
            ? t("resource_collections.remove_resource_error")
            : t("resource_collections.add_resource_error"),
          expiration: 5000
        });
      }
    }
  };

  const toggleCollectionOnly = event => {
    event.preventDefault();

    setFilters({
      ...filters,
      resourceCollection: filters.resourceCollection
        ? null
        : resourceCollection.id
    });
  };

  const collectionFilterEnabled = !isNil(filters.resourceCollection);

  const toggleLabel = collectionFilterEnabled
    ? "resource_collections.show_all_projects"
    : "resource_collections.show_collection_projects";

  return resources ? (
    <EntitiesList
      entityComponent={ResourceRow}
      entityComponentProps={{
        showSwitch: true,
        onSwitchChange: addRemoveResource,
        switchValue: id => memberIds.has(id)
      }}
      title={t("glossary.resource_title_case_other")}
      titleStyle="bar"
      titleTag="h2"
      titleActions={[
        {
          label: toggleLabel,
          onClick: toggleCollectionOnly,
          icon: collectionFilterEnabled ? "circlePlus24" : "circleMinus24"
        }
      ]}
      entities={resources}
      unit={t("glossary.resource", {
        count: meta?.pagination?.totalCount
      })}
      pagination={meta?.pagination}
      showCount
      search={<Search {...searchProps} />}
    />
  ) : null;
}
