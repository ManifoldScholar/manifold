import { useTranslation } from "react-i18next";
import { readingGroupsAPI, bulkDeleteAPI } from "api";
import authorize from "lib/react-router/loaders/authorize";
import loadList from "lib/react-router/loaders/loadList";
import {
  useListQueryParams,
  useNotifications,
  useFocusAfterRemoval
} from "hooks";
import useConfirmation from "hooks/useConfirmation";
import Dialog from "components/global/dialog";
import EntitiesList, {
  Search,
  ReadingGroupRow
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

export const loader = async ({ context, url }) => {
  await authorize({
    url,
    context,
    ability: "update",
    entity: ["readingGroup"]
  });
  return loadList({
    url,
    context,
    fetchFn: readingGroupsAPI.index,
    options: {
      defaultFilters: INIT_FILTERS,
      defaultPagination: { page: 1, perPage: 10 }
    }
  });
};

export const action = intentAction({
  destroy: ({ data }) => readingGroupsAPI.destroy(data.id),
  bulkDelete: ({ data }) => bulkDeleteAPI.readingGroups(data.params)
});

export default function GroupsLayout({ loaderData }) {
  const { t } = useTranslation();
  const { confirm, confirmation } = useConfirmation();
  const { addNotification } = useNotifications();

  const { searchProps } = useListQueryParams({
    initSize: 10,
    initFilters: INIT_FILTERS,
    initSearchProps: INIT_SEARCH_PROPS
  });

  const { data: readingGroups, meta } = loaderData;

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
  } = useBulkActions(readingGroups, searchProps.filters);

  const { onReset, setParam } = useClearBulkSelectionWithFilters(
    searchProps.onReset,
    searchProps.setParam,
    resetBulkSelection,
    bulkSelectionEmpty
  );

  const { submit } = useActionSubmit();

  const { listRef, rememberRemoval } = useFocusAfterRemoval(readingGroups);

  const onDelete = (id, name) => {
    confirm({
      heading: t("modals.delete_reading_group", { name }),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        rememberRemoval(id);
        await submit("destroy", { id });
        closeDialog();
      }
    });
  };

  const unit = t("glossary.reading_group", {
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
            entity: t("glossary.reading_group", { count: total })
          }),
          expiration: 5000
        });
        closeDialog();
        resetBulkSelection();
      }
    });
  };

  const currentPageIds = readingGroups?.map(a => a.id);

  return (
    <main id="skip-to-main" tabIndex={-1} className="backend-detail">
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <EntitiesList
        wrapperRef={listRef}
        aria-label={t("titles.groups")}
        entityComponent={ReadingGroupRow}
        entityComponentProps={{
          onDelete,
          bulkActionsActive,
          bulkSelection,
          addItem,
          removeItem
        }}
        entities={readingGroups}
        title={t("glossary.reading_group_title_case", {
          count: meta?.pagination?.totalCount
        })}
        titleIcon="ReadingGroup24"
        titleStyle="bar"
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
        showCountInTitle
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
    </main>
  );
}
