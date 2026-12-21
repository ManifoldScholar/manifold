import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { usersAPI, userGroupMembershipsAPI, userGroupsAPI } from "api";
import EntitiesList, {
  UserRow,
  Search
} from "backend/components/list/EntitiesList";
import { useListQueryParams, useFetch, useApiCallback } from "hooks";
import withFilteredLists, { userFilters } from "hoc/withFilteredLists";
import withConfirmation from "hoc/withConfirmation";

function UserGroupUsers({
  entitiesListSearchProps,
  entitiesListSearchParams,
  confirm
}) {
  const { t } = useTranslation();
  const { userGroup } = useOutletContext();

  const [allVisible, setAllVisible] = useState(false);

  const { pagination, filters, searchProps } = useListQueryParams({
    initSize: 10,
    initFilters: entitiesListSearchParams.users,
    initSearchProps: entitiesListSearchProps("users")
  });

  const { data: users, meta: usersMeta } = useFetch({
    request: [usersAPI.index, filters, pagination],
    condition: allVisible
  });

  const {
    data: members,
    meta: membersMeta,
    refresh: refreshMembers
  } = useFetch({
    request: [userGroupsAPI.members, userGroup.id]
  });

  const unit = t("glossary.user", { count: usersMeta?.pagination?.totalCount });

  const createMembership = useApiCallback(userGroupMembershipsAPI.create);
  const destroyMembership = useApiCallback(userGroupMembershipsAPI.destroy);

  const toggleLabel = !allVisible
    ? t("records.user_groups.users.add_members")
    : t("records.user_groups.users.show_members_only");

  const onAddMember = async (id, name) => {
    const heading = t("modals.add_auth_membership", {
      name,
      group: userGroup.attributes.name
    });
    const message = t("modals.add_auth_membership_body");
    if (confirm)
      confirm(heading, message, async () => {
        await createMembership({ id, userGroupId: userGroup.id });
        refreshMembers();
      });
  };

  const onRemoveMember = (id, name) => {
    const heading = t("modals.delete_auth_membership", { name });
    const message = t("modals.delete_auth_membership_body");
    if (confirm)
      confirm(heading, message, async () => {
        await destroyMembership({ id, userGroupId: userGroup.id });
        refreshMembers();
      });
  };

  const canRender = allVisible
    ? !!users && !!usersMeta
    : !!members && !!membersMeta;

  const memberUsers = members?.map(m => ({
    ...m.relationships?.user,
    membershipId: m.id
  }));

  return canRender ? (
    <div>
      <EntitiesList
        title={t("records.user_groups.users.header")}
        titleStyle="bar"
        titleActions={[
          {
            label: toggleLabel,
            onClick: () => setAllVisible(!allVisible),
            icon: !allVisible ? "circlePlus24" : "circleMinus24"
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
        unit={unit}
        pagination={allVisible ? usersMeta.pagination : membersMeta.pagination}
        showCount={allVisible}
        search={allVisible ? <Search {...searchProps} /> : undefined}
      />
    </div>
  ) : null;
}

export default withFilteredLists(withConfirmation(UserGroupUsers), {
  users: userFilters()
});
