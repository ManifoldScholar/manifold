import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";
import { exportTargetsAPI } from "api";
import loadEntity from "lib/react-router/loaders/loadEntity";
import Layout from "components/backend/layout";
import useConfirmation from "hooks/useConfirmation";
import Dialog from "components/global/dialog";
import ExportTargetForm from "components/backend/export-targets/Form";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const handle = { drawer: true };

export const loader = async ({ params, context, url }) => {
  return loadEntity({
    context,
    fetchFn: () => exportTargetsAPI.show(params.id),
    url
  });
};

export const action = intentAction({
  save: {
    mutation: ({ data, params }) => exportTargetsAPI.update(params.id, data)
  },
  destroy: {
    mutation: ({ params }) => exportTargetsAPI.destroy(params.id),
    redirectTo: () => "/backend/settings/export-targets"
  }
});

export default function SettingsExportTargetsEdit({
  loaderData: exportTarget
}) {
  const { t } = useTranslation();
  const fetcher = useFetcher();
  const { confirm, confirmation } = useConfirmation();

  const { submit } = useActionSubmit();

  const handleExportTargetDestroy = () => {
    confirm({
      heading: t("modals.delete_export_target"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        try {
          await submit("destroy");
        } catch {
          closeDialog();
        }
      }
    });
  };

  return (
    <div>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <Layout.DrawerHeader
        title={exportTarget.attributes.name}
        buttons={[
          {
            onClick: handleExportTargetDestroy,
            icon: "delete32",
            label: t("actions.delete"),
            className: "utility-button__icon--notice"
          }
        ]}
      />
      <ExportTargetForm fetcher={fetcher} model={exportTarget} />
    </div>
  );
}
