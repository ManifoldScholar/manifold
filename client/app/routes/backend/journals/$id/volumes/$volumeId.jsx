import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";
import { journalVolumesAPI } from "api";
import loadEntity from "lib/react-router/loaders/loadEntity";
import { useConfirmation, useNotifications } from "hooks";
import Volume from "components/backend/volume";
import Layout from "components/backend/layout";
import Dialog from "components/global/dialog";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const handle = { drawer: true };

export const loader = async ({ params, context, url }) => {
  return loadEntity({
    context,
    fetchFn: () => journalVolumesAPI.show(params.volumeId),
    url
  });
};

export const action = intentAction({
  save: {
    mutation: ({ data, params }) =>
      journalVolumesAPI.update(params.volumeId, data)
  },
  destroy: {
    mutation: ({ params }) => journalVolumesAPI.destroy(params.volumeId),
    redirectTo: ({ params }) => `/backend/journals/${params.id}/volumes`
  }
});

export default function JournalVolumeEdit({ loaderData: volume }) {
  const { t } = useTranslation();
  const fetcher = useFetcher();
  const { confirm, confirmation } = useConfirmation();
  const { addNotification } = useNotifications();

  const { submit } = useActionSubmit();

  const handleDelete = () => {
    confirm({
      heading: t("modals.delete_volume"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        try {
          await submit("destroy");
          addNotification({
            level: 0,
            id: `JOURNAL_VOLUME_DESTROYED_${volume.id}`,
            heading: t("notifications.volume_delete"),
            body: t("notifications.volume_body", {
              number: volume?.attributes?.number
            }),
            expiration: 5000
          });
        } catch {
          closeDialog();
        }
      }
    });
  };

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <section>
        <Layout.DrawerHeader
          title={t("volumes.edit_header")}
          buttons={[
            {
              onClick: handleDelete,
              icon: "delete32",
              label: t("actions.delete"),
              entity: volume,
              ability: "delete",
              className: "utility-button__icon--notice"
            }
          ]}
        />
        <Volume.Form fetcher={fetcher} model={volume} />
      </section>
    </>
  );
}
