import { useTranslation } from "react-i18next";
import { useLocation, useRevalidator } from "react-router";
import { pendingEntitlementsAPI } from "api";
import authorize from "lib/react-router/loaders/authorize";
import loadList from "lib/react-router/loaders/loadList";
import OutletWithDrawers from "components/global/router/OutletWithDrawers";
import { useListQueryParams, useFocusAfterRemoval } from "hooks";
import useConfirmation from "hooks/useConfirmation";
import Dialog from "components/global/dialog";
import EntitiesList, {
  Button,
  Search,
  PendingEntitlementRow
} from "components/backend/list/EntitiesList";
import PageHeader from "components/backend/layout/PageHeader";
import { INIT_FILTERS, INIT_SEARCH_PROPS } from "./filters";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const loader = async ({ context, url }) => {
  await authorize({
    url,
    context,
    ability: "update",
    entity: ["pendingEntitlement"]
  });
  return loadList({
    url,
    context,
    fetchFn: pendingEntitlementsAPI.index,
    options: {
      defaultPagination: { page: 1, perPage: 10 },
      defaultFilters: INIT_FILTERS
    }
  });
};

export const action = intentAction({
  destroy: ({ data }) => pendingEntitlementsAPI.destroy(data.id)
});

export default function PendingEntitlementsLayout({ loaderData }) {
  const { t } = useTranslation();
  const location = useLocation();
  const { revalidate } = useRevalidator();
  const { confirm, confirmation } = useConfirmation();

  const { searchProps } = useListQueryParams({
    initSize: 10,
    initFilters: INIT_FILTERS,
    initSearchProps: INIT_SEARCH_PROPS
  });

  const { data: entitlements, meta } = loaderData;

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

  const actions = [
    {
      label: "entitlements.imports.view_imports_label",
      path: "/backend/records/entitlement-imports",
      icon: "eyeOpen32"
    }
  ];

  const drawerProps = {
    lockScroll: "always",
    wide: true,
    closeUrl: "/backend/records/entitlements",
    showNotifications: location.pathname.includes("import")
  };

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <OutletWithDrawers drawerProps={drawerProps} />
      {entitlements && (
        <>
          <PageHeader
            type="entitlements"
            title={t("entitlements.pending.header")}
            actions={actions}
          />
          <EntitiesList
            wrapperRef={listRef}
            aria-label={t("entitlements.pending.header")}
            entityComponent={PendingEntitlementRow}
            entityComponentProps={{ onDelete }}
            entities={entitlements}
            buttons={[
              <Button
                key="add"
                path="/backend/records/entitlements/new"
                type="add"
                text={t("entitlements.pending.add_button_label")}
                authorizedFor="entitlement"
              />,
              <Button
                key="import"
                path="/backend/records/entitlements/import"
                type="import"
                text={t("entitlements.pending.import_button_label")}
                authorizedFor="entitlement"
              />,
              <Button
                key="refresh"
                tag="button"
                style={{ marginInlineStart: "auto" }}
                onClick={revalidate}
                type="reload"
                text="Refresh"
                authorizedFor="entitlement"
              />
            ]}
            search={<Search {...searchProps} />}
            pagination={meta?.pagination}
            showCount
            unit={t("glossary.pending_entitlement", {
              count: meta?.pagination?.totalCount
            })}
          />
        </>
      )}
    </>
  );
}
