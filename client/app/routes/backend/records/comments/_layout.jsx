import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { commentsAPI, bulkDeleteAPI } from "api";
import authorize from "lib/react-router/loaders/authorize";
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
  CommentRow
} from "components/backend/list/EntitiesList";
import {
  useBulkActions,
  useClearBulkSelectionWithFilters,
  SelectAll,
  BulkActionButtons
} from "components/backend/list/EntitiesList/List/bulkActions";
import PageHeader from "components/backend/layout/PageHeader";
import { INIT_FILTERS, INIT_SEARCH_PROPS } from "./filters";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const loader = async ({ context, url }) => {
  await authorize({ url, context, kind: "admin" });
  return loadList({
    url,
    context,
    fetchFn: commentsAPI.adminIndex,
    options: {
      defaultFilters: INIT_FILTERS,
      defaultPagination: { page: 1, perPage: 10 }
    }
  });
};

export const action = intentAction({
  destroy: ({ data }) => commentsAPI.destroy(data.id),
  bulkDelete: ({ data }) => bulkDeleteAPI.comments(data.params)
});

export default function CommentsLayout({ loaderData }) {
  const { t } = useTranslation();
  const { id } = useParams();
  const { confirm, confirmation } = useConfirmation();
  const { addNotification } = useNotifications();

  const { searchProps } = useListQueryParams({
    initSize: 10,
    initFilters: INIT_FILTERS,
    initSearchProps: INIT_SEARCH_PROPS
  });

  const { data: comments, meta } = loaderData;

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
  } = useBulkActions(comments, searchProps.filters);

  const { onReset, setParam } = useClearBulkSelectionWithFilters(
    searchProps.onReset,
    searchProps.setParam,
    resetBulkSelection,
    bulkSelectionEmpty
  );

  const { submit } = useActionSubmit();

  const { listRef, rememberRemoval } = useFocusAfterRemoval(comments);

  const onDelete = annotationId => {
    confirm({
      heading: t("modals.delete_comment"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        rememberRemoval(annotationId);
        await submit("destroy", { id: annotationId });
        closeDialog();
      }
    });
  };

  const unit = t("glossary.comment", {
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
            entity: t("glossary.comment", { count: total })
          }),
          expiration: 5000
        });
        closeDialog();
        resetBulkSelection();
      }
    });
  };

  const currentPageIds = comments?.map(a => a.id);

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <OutletWithDrawers
        drawerProps={{
          lockScroll: "always",
          closeUrl: "/backend/records/comments"
        }}
      />
      <PageHeader type="list" title={t("titles.comments")} />
      <EntitiesList
        wrapperRef={listRef}
        aria-label={t("titles.comments")}
        entityComponent={CommentRow}
        entityComponentProps={{
          bulkActionsActive,
          bulkSelection,
          addItem,
          removeItem,
          onDelete,
          active: id
        }}
        entities={comments}
        search={
          <Search {...searchProps} setParam={setParam} onReset={onReset} />
        }
        pagination={meta?.pagination}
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
        unit={unit}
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
