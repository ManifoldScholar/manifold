import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router";
import { userGroupMembershipsAPI, userGroupsAPI } from "api";
import loadList from "lib/react-router/loaders/loadList";
import { useListQueryParams, useConfirmation } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";
import useResourceLoader, { resourcePath } from "hooks/useResourceLoader";
import intentAction from "lib/react-router/helpers/intentAction";
import Dialog from "components/global/dialog";
import EntitiesList, {
  UserRow,
  Search
} from "components/backend/list/EntitiesList";
import { INIT_FILTERS, INIT_SEARCH_PROPS } from "../../users/filters";

export const loader = async ({ params, url, context }) => {
  return loadList({
    url,
    context,
    fetchFn: () => userGroupsAPI.members(params.id),
    options: { skipFilters: true, skipPagination: true }
  });
};

export const action = intentAction({
  addMember: ({ data, params }) =>
    userGroupMembershipsAPI.create({ id: data.userId, userGroupId: params.id }),
  removeMember: ({ data, params }) =>
    userGroupMembershipsAPI.destroy({
      id: data.membershipId,
      userGroupId: params.id
    })
});

export default function UserGroupUsersRoute({ loaderData }) {
  const { t } = useTranslation();
  const { userGroup } = useOutletContext();
  const { submit } = useActionSubmit();
  const { confirm, confirmation } = useConfirmation();

  const [allVisible, setAllVisible] = useState(false);

  const { pagination, filters, searchProps } = useListQueryParams({
    initSize: 10,
    initFilters: INIT_FILTERS,
    initSearchProps: INIT_SEARCH_PROPS
  });

  // Every user, to pick new members from, loads once asked for
  const { data: users, meta: usersMeta } = useResourceLoader(
    resourcePath("/data/users", { filters, pagination }),
    { enabled: allVisible }
  );

  const { data: members, meta: membersMeta } = loaderData;

  const onAddMember = (id, name) => {
    confirm({
      heading: t("modals.add_auth_membership", {
        name,
        group: userGroup.attributes.name
      }),
      message: t("modals.add_auth_membership_body"),
      callback: async closeDialog => {
        await submit("addMember", { userId: id });
        closeDialog();
      }
    });
  };

  const onRemoveMember = (id, name) => {
    confirm({
      heading: t("modals.delete_auth_membership", { name }),
      message: t("modals.delete_auth_membership_body"),
      callback: async closeDialog => {
        await submit("removeMember", { membershipId: id });
        closeDialog();
      }
    });
  };

  const memberUsers = members?.map(m => ({
    ...m.relationships?.user,
    membershipId: m.id
  }));

  const canRender = allVisible ? !!users && !!usersMeta : !!members;

  const toggleLabel = allVisible
    ? t("records.user_groups.users.show_members_label")
    : t("records.user_groups.users.add_members_label");

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      {canRender && (
        <EntitiesList
          title={t("records.user_groups.users.header")}
          titleStyle="bar"
          titleActions={[
            {
              label: toggleLabel,
              onClick: () => setAllVisible(!allVisible),
              icon: allVisible ? "circleMinus24" : "circlePlus24"
            }
          ]}
          entityComponent={UserRow}
          entityComponentProps={{
            membersView: !allVisible,
            groupAction: allVisible ? onAddMember : onRemoveMember,
            groupActionIcon: allVisible ? "circlePlus24" : "circleMinus24",
            memberIds: memberUsers?.map(m => m.id)
          }}
          entities={allVisible ? users : memberUsers}
          unit={t("glossary.user", {
            count: usersMeta?.pagination?.totalCount
          })}
          pagination={
            allVisible ? usersMeta?.pagination : membersMeta?.pagination
          }
          showCount={allVisible}
          search={allVisible ? <Search {...searchProps} /> : undefined}
        />
      )}
    </>
  );
}
