import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router";
import { readingGroupsAPI, bulkDeleteAPI, annotationsAPI } from "api";
import loadList from "lib/react-router/loaders/loadList";
import OutletWithDrawers from "components/global/router/OutletWithDrawers";
import {
  useListQueryParams,
  useNotifications,
  useFocusAfterRemoval
} from "hooks";
import useConfirmation from "hooks/useConfirmation";
import Dialog from "components/global/dialog";
import EntitiesList, {
  Search,
  AnnotationRow
} from "components/backend/list/EntitiesList";
import {
  useBulkActions,
  useClearBulkSelectionWithFilters,
  SelectAll,
  BulkActionButtons
} from "components/backend/list/EntitiesList/List/bulkActions";
import { INIT_FILTERS, INIT_SEARCH_PROPS } from "./filters";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const loader = async ({ params, url, context }) => {
  return loadList({
    url,
    context,
    fetchFn: (filters, pagination) =>
      readingGroupsAPI.annotations(params.id, filters, pagination),
    options: {
      defaultFilters: INIT_FILTERS,
      defaultPagination: { page: 1, perPage: 20 },
      arrayKeys: ["formats"]
    }
  });
};

export const action = intentAction({
  destroy: ({ data }) => annotationsAPI.destroy(data.id),
  bulkDelete: ({ data }) => bulkDeleteAPI.annotations(data.params)
});

export default function GroupAnnotationsLayout({ loaderData }) {
  const { t } = useTranslation();
  const { readingGroup } = useOutletContext() || {};
  const { confirm, confirmation } = useConfirmation();
  const { addNotification } = useNotifications();

  const { searchProps } = useListQueryParams({
    initSize: 20,
    initFilters: INIT_FILTERS,
    initSearchProps: INIT_SEARCH_PROPS
  });

  const { data: annotations, meta } = loaderData;

  const {
    bulkActionsActive,
    toggleBulkActions,
    resetBulkSelection,
    handleSelectAll,
    bulkSelection,
    bulkSelectionEmpty,
    addItem,
    removeItem,
    addPage
  } = useBulkActions(annotations, searchProps.filters);

  const { onReset, setParam } = useClearBulkSelectionWithFilters(
    searchProps.onReset,
    searchProps.setParam,
    resetBulkSelection,
    bulkSelectionEmpty
  );

  const { submit } = useActionSubmit();

  const { listRef, rememberRemoval } = useFocusAfterRemoval(annotations);

  const onDelete = id => {
    confirm({
      heading: t("modals.delete_annotation"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        rememberRemoval(id);
        await submit("destroy", { id });
        closeDialog();
      }
    });
  };

  const unit = t("glossary.annotation", {
    count: meta?.pagination?.totalCount
  });

  const onBulkDelete = () => {
    const count = bulkSelection.filters
      ? meta?.pagination?.totalCount
      : bulkSelection.ids.length;
    confirm({
      heading: t("modals.bulk_delete", { count, unit }),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        const params = bulkSelection.filters
          ? { filters: bulkSelection.filters, ids: [] }
          : { filters: {}, ids: bulkSelection.ids };
        const { result: res } = await submit("bulkDelete", { params });
        const total = res.bulk_deletions.total;
        addNotification({
          level: 0,
          id: "BULK_DELETE_SUCCESS",
          heading: t("notifications.bulk_delete_success"),
          body: t("notifications.bulk_delete_success_body", {
            count: total,
            entity: t("glossary.annotation", { count: total })
          }),
          expiration: 5000
        });
        closeDialog();
        resetBulkSelection();
      }
    });
  };

  const closeUrl = `/backend/groups/${readingGroup?.id}/annotations`;
  const currentPageIds = annotations?.map(a => a.id);

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <OutletWithDrawers
        drawerProps={{
          lockScroll: "always",
          closeUrl
        }}
      />
      <EntitiesList
        wrapperRef={listRef}
        aria-label={t("titles.annotations")}
        entityComponent={AnnotationRow}
        entityComponentProps={{
          bulkActionsActive,
          bulkSelection,
          addItem,
          removeItem,
          onDelete,
          hideRG: true,
          linkOverride: id =>
            `/backend/groups/${readingGroup?.id}/annotations/${id}`
        }}
        title={t("reading_groups.annotations_header")}
        titleStyle="bar"
        titleTag="h2"
        entities={annotations}
        unit={unit}
        pagination={meta?.pagination}
        search={
          <Search {...searchProps} setParam={setParam} onReset={onReset} />
        }
        showCount={
          bulkActionsActive ? (
            <SelectAll
              pagination={meta?.pagination}
              unit={unit}
              onSelect={handleSelectAll}
              onSelectPage={() => addPage(currentPageIds)}
              onClear={resetBulkSelection}
              allSelected={!!bulkSelection.filters}
              idsSelectedCount={bulkSelection.ids.length}
            />
          ) : (
            true
          )
        }
        buttons={[
          <BulkActionButtons
            key="bulk"
            active={bulkActionsActive}
            onBulkDelete={onBulkDelete}
            toggleBulkActions={toggleBulkActions}
            actionsDisabled={bulkSelectionEmpty}
          />
        ]}
      />
    </>
  );
}
