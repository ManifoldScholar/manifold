import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router";
import { readingGroupsAPI, readingGroupMembershipsAPI } from "api";
import loadList from "lib/react-router/loaders/loadList";
import { useFocusAfterRemoval } from "hooks";
import useConfirmation from "hooks/useConfirmation";
import Dialog from "components/global/dialog";
import EntitiesList, {
  ReadingGroupMemberRow
} from "components/backend/list/EntitiesList";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const loader = async ({ params, url, context }) => {
  return loadList({
    url,
    context,
    fetchFn: (filters, pagination) =>
      readingGroupsAPI.members(params.id, filters, pagination),
    options: {
      defaultFilters: { withUpdateAbility: true },
      defaultPagination: { page: 1, perPage: 20 }
    }
  });
};

export const action = intentAction({
  destroy: ({ data }) => readingGroupMembershipsAPI.destroy(data.id)
});

export default function GroupMembers({ loaderData }) {
  const { t } = useTranslation();
  const { readingGroup } = useOutletContext() || {};
  const { confirm, confirmation } = useConfirmation();

  const { data, meta } = loaderData;

  const { submit } = useActionSubmit();

  const { listRef, rememberRemoval } = useFocusAfterRemoval(data);

  const onDelete = (id, name) => {
    confirm({
      heading: t("modals.delete_membership", { name }),
      message: t("modals.delete_membership_body"),
      callback: async closeDialog => {
        rememberRemoval(id);
        await submit("destroy", { id });
        closeDialog();
      }
    });
  };

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <EntitiesList
        wrapperRef={listRef}
        entityComponent={ReadingGroupMemberRow}
        entityComponentProps={{ readingGroup, onDelete }}
        title={t("reading_groups.members_header")}
        titleStyle="bar"
        titleTag="h2"
        entities={data}
        unit={t("glossary.member", {
          count: meta?.pagination?.totalCount || 0
        })}
        pagination={meta?.pagination}
        showCount
      />
    </>
  );
}
