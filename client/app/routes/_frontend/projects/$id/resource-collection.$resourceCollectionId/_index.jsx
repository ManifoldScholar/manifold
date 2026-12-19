import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router";
import { resourceCollectionsAPI } from "api";
import { RegisterBreadcrumbs } from "components/global/atomic/Breadcrumbs";
import useEntityHeadContent from "components/frontend/entity/useEntityHeadContent";
import HeadContent from "components/global/HeadContent";
import EntityCollection from "components/frontend/entity/Collection";
import { RESOURCE_DEFAULT_ORDER } from "components/frontend/resource/constants";
import ResourceCollectionAnnotations from "components/frontend/resource-collection/Annotations";
import { useListSearchParams, useListFilters } from "hooks";
import checkLibraryMode from "lib/react-router/loaders/checkLibraryMode";
import loadList from "lib/react-router/loaders/loadList";
import createListClientLoader from "lib/react-router/loaders/createListClientLoader";
import { queryApi } from "api";
import { useSettings } from "hooks";
import { getJournalBreadcrumbs } from "helpers/breadcrumbs";

export const handle = { frontendMode: { isProjectSubpage: true } };

const DEFAULT_FILTERS = {};

const getBreadcrumbs = ({ journalBreadcrumbs, collection, project, t }) => {
  const projectCrumb = {
    to: `/projects/${project.attributes.slug}`,
    label: project.attributes.titlePlaintext
  };
  const resourcesCrumb = {
    to: `/projects/${project.attributes.slug}/resource-collections`,
    label: t("glossary.resource_collection_other")
  };
  const collectionCrumb = collection
    ? {
        to: `/projects/${project.attributes.slug}/resource-collection/${collection.attributes.slug}`,
        label: collection.attributes.title
      }
    : null;
  return journalBreadcrumbs
    ? [...journalBreadcrumbs, resourcesCrumb, collectionCrumb].filter(Boolean)
    : [projectCrumb, resourcesCrumb, collectionCrumb].filter(Boolean);
};

export const loader = async ({ params, context, url }) => {
  checkLibraryMode({ url, context });

  const { resourceCollectionId } = params;

  const [resourcesResult, annotationsResult] = await Promise.allSettled([
    loadList({
      url,
      context,
      fetchFn: (filters, pagination) =>
        resourceCollectionsAPI.collectionResources(
          resourceCollectionId,
          filters,
          pagination
        ),
      options: {
        defaultFilters: DEFAULT_FILTERS
      }
    }),
    queryApi(
      resourceCollectionsAPI.annotations(resourceCollectionId, undefined, {
        number: 1,
        size: 5
      }),
      context
    )
  ]);

  const resourcesData =
    resourcesResult.status === "fulfilled" ? resourcesResult.value : null;
  const annotationsData =
    annotationsResult.status === "fulfilled" ? annotationsResult.value : null;

  return {
    ...resourcesData,
    initialAnnotations: annotationsData?.data ?? [],
    initialAnnotationsMeta: annotationsData?.meta ?? null
  };
};

export const clientLoader = async ({ params, serverLoader, url }) => {
  const { resourceCollectionId } = params;

  const fetchFn = (filters, pagination) =>
    resourceCollectionsAPI.collectionResources(
      resourceCollectionId,
      filters,
      pagination
    );

  const clientLoaderFn = createListClientLoader({
    hydrateKey: "__resourceCollectionResourcesHydrated",
    fetchFn,
    options: {
      defaultFilters: DEFAULT_FILTERS
    }
  });

  return clientLoaderFn({ url, serverLoader });
};

export default function ResourceCollectionDetailRoute({ loaderData }) {
  const { project, collection } = useOutletContext();
  const { t } = useTranslation();
  const settings = useSettings();
  const libraryDisabled = settings?.attributes?.general?.libraryDisabled;

  const { data: resources, meta, initialAnnotations, initialAnnotationsMeta } =
    loaderData || {};

  const { filters, setFilters } = useListSearchParams({
    defaultFilters: DEFAULT_FILTERS
  });

  const filterProps = useListFilters({
    onFilterChange: param => setFilters(param),
    initialState: filters,
    resetState: DEFAULT_FILTERS,
    options: {
      sort: true,
      defaultOrder: RESOURCE_DEFAULT_ORDER,
      kinds: collection?.attributes.resourceKinds,
      tags: collection?.attributes.resourceTags
    }
  });

  const journalBreadcrumbs = project?.attributes?.isJournalIssue
    ? getJournalBreadcrumbs(project, t, libraryDisabled)
    : null;

  const headContentProps = useEntityHeadContent(collection, project);

  const breadcrumbs = getBreadcrumbs({
    project,
    collection,
    journalBreadcrumbs,
    t
  });

  return (
    <>
      <HeadContent {...headContentProps} />
      <RegisterBreadcrumbs breadcrumbs={breadcrumbs} />
      <EntityCollection.ProjectResourceCollectionDetail
        resourceCollection={collection}
        resources={resources}
        project={project}
        meta={meta}
        filterProps={filterProps}
      />
      <ResourceCollectionAnnotations
        collection={collection}
        initialAnnotations={initialAnnotations}
        initialAnnotationsMeta={initialAnnotationsMeta}
      />
    </>
  );
}
