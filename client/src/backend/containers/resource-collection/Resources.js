import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { resourceCollectionsAPI, projectsAPI } from "api";
import {
  useListQueryParams,
  useFetch,
  useApiCallback,
  useNotification
} from "hooks";
import EntitiesList, {
  Search,
  ResourceRow
} from "backend/components/list/EntitiesList";
import withFilteredLists, { resourceFilters } from "hoc/withFilteredLists";
import isNil from "lodash/isNil";

function ResourceCollectionResourcesContainer({
  entitiesListSearchProps,
  entitiesListSearchParams
}) {
  const { t } = useTranslation();
  const { resourceCollection, refresh: refreshCollection } = useOutletContext();

  const { project, resources: collectionResources } =
    resourceCollection?.relationships ?? {};

  const { pagination, filters, setFilters, searchProps } = useListQueryParams({
    initSize: 5,
    initFilters: entitiesListSearchParams.resources,
    initSearchProps: resourceFilters.dynamicParams(
      entitiesListSearchProps("resources"),
      project
    )
  });

  const { data: resources, meta, refresh } = useFetch({
    request: [projectsAPI.resources, project.id, filters, pagination],
    dependencies: [filters]
  });

  const addResource = useApiCallback(resourceCollectionsAPI.addResource);
  const removeResource = useApiCallback(
    resourceCollectionsAPI.removeResource,
    { suppressErrors: true } // supress 404 when removing a non-member
  );

  const notifyRemoveError = useNotification(() => ({
    id: "RESOURCE_COLLECTION_REMOVE_RESOURCE_ERROR",
    level: 2,
    heading: t("resource_collections.remove_resource_error"),
    expiration: 5000
  }));

  // Track membership locally so each switch reflects its own request, however
  // quickly several are toggled.
  const [memberIds, setMemberIds] = useState(
    () => new Set((collectionResources ?? []).map(r => r.id))
  );

  // The collection in the outlet context lists its resources. Reload it after
  // leaving this screen so other screens don't show stale membership.
  const changedRef = useRef(false);
  const refreshCollectionRef = useRef(refreshCollection);
  refreshCollectionRef.current = refreshCollection;
  useEffect(
    () => () => {
      const reload = refreshCollectionRef.current;
      if (changedRef.current && reload) reload();
    },
    []
  );

  if (!resourceCollection) return null;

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
      if (isInCollection) {
        await removeResource(resourceCollection.id, resource.id);
      } else {
        await addResource(resourceCollection.id, resource.id);
      }
    } catch (error) {
      // keep the optimistic update if desired state is already applied
      const alreadyApplied = isInCollection
        ? error?.status === 404
        : error?.status === 409;

      if (!alreadyApplied) {
        setMembership(resource.id, isInCollection);
        // Remove errors are suppressed globally, so report them here.
        if (isInCollection) notifyRemoveError();
        return;
      }
    }

    changedRef.current = true;
    refresh();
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

export default withFilteredLists(ResourceCollectionResourcesContainer, {
  resources: resourceFilters.defaultParams()
});

ResourceCollectionResourcesContainer.displayName =
  "ResourceCollection.Resources";
