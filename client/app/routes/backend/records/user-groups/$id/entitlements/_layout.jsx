import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router";
import { userGroupEntitlementsAPI, userGroupsAPI } from "api";
import loadList from "lib/react-router/loaders/loadList";
import OutletWithDrawers from "components/global/router/OutletWithDrawers";
import { useConfirmation, useFocusAfterRemoval } from "hooks";
import Dialog from "components/global/dialog";
import EntitiesList, {
  Button,
  UserGroupEntitlementRow
} from "components/backend/list/EntitiesList";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const loader = async ({ params, url, context }) => {
  return loadList({
    url,
    context,
    fetchFn: () => userGroupsAPI.entitlements(params.id),
    options: { skipFilters: true, skipPagination: true }
  });
};

export const action = intentAction({
  destroy: ({ data, params }) =>
    userGroupEntitlementsAPI.destroy({ id: data.id, userGroupId: params.id })
});

export default function UserGroupEntitlementsLayout({ loaderData }) {
  const { t } = useTranslation();
  const { userGroup } = useOutletContext();
  const { confirm, confirmation } = useConfirmation();

  const { data: entitlements } = loaderData;

  const { submit } = useActionSubmit();

  const { listRef, rememberRemoval } = useFocusAfterRemoval(entitlements);

  const onDelete = id => {
    confirm({
      heading: t("modals.delete_entitlement"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        rememberRemoval(id);
        await submit("destroy", { id });
        closeDialog();
      }
    });
  };

  const drawerProps = {
    lockScroll: "always",
    wide: true,
    closeUrl: `/backend/records/user-groups/${userGroup.id}/entitlements`
  };

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <OutletWithDrawers
        drawerProps={drawerProps}
        context={{ userGroup, entitlements }}
      />
      {entitlements && (
        <EntitiesList
          wrapperRef={listRef}
          title={t("records.user_groups.entitlements.header")}
          titleStyle="bar"
          entities={entitlements}
          entityComponent={UserGroupEntitlementRow}
          entityComponentProps={{ onDelete, userGroupId: userGroup.id }}
          buttons={[
            <Button
              key="add"
              path={`/backend/records/user-groups/${userGroup.id}/entitlements/new`}
              type="add"
              text={t("records.user_groups.entitlements.add_button_label")}
            />
          ]}
        />
      )}
    </>
  );
}
