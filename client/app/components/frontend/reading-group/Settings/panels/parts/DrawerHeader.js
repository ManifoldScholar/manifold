import { useCallback } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Layout from "components/backend/layout";
import useCollapseContext from "components/global/Collapse/useCollapseContext";
import { readingGroupsAPI } from "api";
import { useApiCallback, useConfirmation } from "hooks";
import Dialog from "components/global/dialog";

export default function DrawerHeader({ readingGroup }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    confirm: confirmDelete,
    confirmation: deleteConfirmation
  } = useConfirmation();

  const destroyGroup = useApiCallback(readingGroupsAPI.destroy);

  const handleDelete = useCallback(() => {
    const heading = t("messages.reading_group.destroy_heading");
    const message = t("messages.reading_group.destroy_message");
    confirmDelete({
      heading,
      message,
      callback: async closeDialog => {
        try {
          await destroyGroup(readingGroup.id);
          navigate("/my/groups");
          closeDialog();
        } catch (err) {
          console.error(err);
        }
      }
    });
  }, [confirmDelete, t, readingGroup.id, navigate, destroyGroup]);

  const { toggleProps } = useCollapseContext();

  const buttons = [
    ...(readingGroup.links?.clone
      ? [
          {
            icon: "duplicate24",
            label: t("actions.duplicate"),
            className: "utility-button__icon",
            ...toggleProps
          }
        ]
      : []),
    {
      onClick: handleDelete,
      icon: "delete24",
      label: t("actions.delete"),
      className: "utility-button__icon utility-button__icon--notice"
    }
  ];

  return (
    <>
      {deleteConfirmation && <Dialog.Confirm {...deleteConfirmation} />}
      <Layout.DrawerHeader
        title={t("forms.edit_group.title")}
        buttons={buttons}
        buttonLayout="inline"
        small
      />
    </>
  );
}

DrawerHeader.displayName = "ReadingGroup.Settings.DrawerHeader";

DrawerHeader.propTypes = {
  readingGroup: PropTypes.object.isRequired
};
