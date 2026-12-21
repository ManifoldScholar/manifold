import { useOutletContext, useParams } from "react-router";
import { readingGroupsAPI } from "api";
import createListClientLoader from "lib/react-router/loaders/createListClientLoader";
import loadList from "lib/react-router/loaders/loadList";
import EntityCollection from "components/frontend/entity/Collection";
import { useListFilters, useListSearchParams } from "hooks";
import OutletWithDrawers from "components/global/router/OutletWithDrawers";
import * as Styled from "./styles";

const DEFAULT_FILTERS = {
  formats: ["annotation"],
  order: "created_at DESC"
};

export const loader = async ({ params, context, url }) => {
  const fetchFn = (filters, pagination) =>
    readingGroupsAPI.annotations(params.id, filters, pagination);

  return loadList({
    url,
    context,
    fetchFn,
    options: {
      defaultFilters: DEFAULT_FILTERS,
      arrayKeys: ["formats"]
    }
  });
};

export const clientLoader = ({ params, serverLoader, url }) => {
  const fetchFn = (filters, pagination) =>
    readingGroupsAPI.annotations(params.id, filters, pagination);

  const clientLoaderFn = createListClientLoader({
    hydrateKey: "__readingGroupAnnotationsHydrated",
    fetchFn,
    options: {
      defaultFilters: DEFAULT_FILTERS,
      arrayKeys: ["formats"]
    }
  });

  return clientLoaderFn({ url, serverLoader });
};

export default function ReadingGroupAnnotationsRoute({ loaderData }) {
  const { data: annotations, meta } = loaderData;
  const readingGroup = useOutletContext();
  const { id } = useParams();

  const { filters, setFilters } = useListSearchParams({
    defaultFilters: DEFAULT_FILTERS,
    arrayKeys: ["formats"]
  });

  const { annotatedTexts: texts, readingGroupMemberships: memberships } =
    readingGroup?.relationships ?? {};

  const filterProps = useListFilters({
    onFilterChange: state => setFilters(state),
    initialState: filters,
    resetState: null,
    options: { sortChron: true, memberships, texts }
  });

  const closeUrl = `/groups/${id}/annotations`;

  return (
    <Styled.Body>
      <OutletWithDrawers
        context={readingGroup}
        drawerProps={{
          context: "frontend",
          size: "wide",
          position: "overlay",
          lockScroll: "always",
          closeUrl
        }}
      />
      <EntityCollection.GroupAnnotations
        readingGroup={readingGroup}
        annotations={annotations}
        annotationsMeta={meta}
        filterProps={{ ...filterProps, hideSearch: true }}
        isFiltered={!!Object.keys(filters).length}
        nested
      />
    </Styled.Body>
  );
}
