import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router";
import textTracksAPI from "api/resources/textTracks";
import EntitiesList, {
  Button,
  TextTrackRow
} from "components/backend/list/EntitiesList";
import { useNotifications, useFocusAfterRemoval } from "hooks";
import useConfirmation from "hooks/useConfirmation";
import PageHeader from "components/backend/layout/PageHeader";
import OutletWithDrawers from "components/global/router/OutletWithDrawers";
import Dialog from "components/global/dialog";
import loadList from "lib/react-router/loaders/loadList";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const loader = async ({ params, url, context }) => {
  const result = await loadList({
    url,
    context,
    fetchFn: () => textTracksAPI.index(params.id),
    options: { skipFilters: true, skipPagination: true }
  });
  return result?.data ?? [];
};

export const action = intentAction({
  destroy: ({ data, params }) => textTracksAPI.destroy(params.id, data.id)
});

export default function TracksLayout({ loaderData: tracks }) {
  const { t } = useTranslation();
  const resource = useOutletContext();
  const { confirm, confirmation } = useConfirmation();
  const { addNotification } = useNotifications();

  const { submit } = useActionSubmit();

  const { listRef, rememberRemoval } = useFocusAfterRemoval(tracks);

  const onDelete = id => {
    confirm({
      heading: t("modals.delete_track"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        try {
          rememberRemoval(id);
          await submit("destroy", { id });
          closeDialog();
        } catch {
          closeDialog();
          addNotification({
            level: 2,
            id: `TEXT_TRACK_DESTROY_FAILED_${id}`,
            heading: t("notifications.delete_failure", {
              entity: "text track"
            }),
            body: t("notifications.delete_failure_body"),
            expiration: 5000
          });
        }
      }
    });
  };

  const closeUrl = `/backend/projects/resource/${resource.id}/tracks`;

  const drawerProps = {
    lockScroll: "always",
    closeUrl
  };

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <OutletWithDrawers drawerProps={drawerProps} context={resource} />
      <PageHeader type="list" title={t("titles.tracks")} hideBreadcrumbs />
      {!!tracks && (
        <EntitiesList
          wrapperRef={listRef}
          aria-label={t("titles.tracks")}
          entityComponent={TextTrackRow}
          entityComponentProps={{ onDelete, resourceId: resource.id }}
          entities={tracks}
          instructions={t("records.tracks.instructions")}
          buttons={[
            <Button
              path={`/backend/projects/resource/${resource.id}/tracks/new`}
              text={t("records.tracks.button_label")}
              authorizedFor="textTrack"
              type="add"
            />
          ]}
        />
      )}
    </>
  );
}
