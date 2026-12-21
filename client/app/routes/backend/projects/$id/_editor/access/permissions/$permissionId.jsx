import { useTranslation } from "react-i18next";
import { useFetcher, useOutletContext, useParams } from "react-router";
import { permissionsAPI } from "api";
import Layout from "components/backend/layout";
import Dialog from "components/global/dialog";
import PermissionForm from "components/backend/permission/Form";
import useConfirmation from "hooks/useConfirmation";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const handle = { drawer: true };

export const action = intentAction({
  save: {
    mutation: ({ data, params }) =>
      permissionsAPI.update(
        { type: "projects", id: params.id },
        params.permissionId,
        data
      ),
    redirectTo: ({ params }) => `/backend/projects/${params.id}/access/`
  },
  destroy: {
    mutation: ({ params }) =>
      permissionsAPI.destroy(
        { type: "projects", id: params.id },
        params.permissionId
      ),
    redirectTo: ({ params }) => `/backend/projects/${params.id}/access`
  }
});

export default function ProjectPermissionEdit() {
  const { t } = useTranslation();
  const { permissionId } = useParams();
  const { confirm, confirmation } = useConfirmation();
  const fetcher = useFetcher();

  // User data is included on permissionsAPI.index but not show
  // All data needed for this drawer was already fetched in the layout
  const permissions = useOutletContext();
  const permission = permissions.find(p => p.id === permissionId);

  const { submit } = useActionSubmit();

  const handleRemoveAll = () => {
    confirm({
      heading: t("modals.delete_permissions"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        await submit("destroy");
        closeDialog();
      }
    });
  };

  return (
    <section>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <Layout.DrawerHeader
        title={t("projects.permissions.edit_header")}
        buttons={[
          {
            onClick: handleRemoveAll,
            icon: "delete32",
            label: t("actions.delete"),
            className: "utility-button__icon--notice"
          }
        ]}
      />
      <PermissionForm fetcher={fetcher} permission={permission} showUserInput />
    </section>
  );
}
