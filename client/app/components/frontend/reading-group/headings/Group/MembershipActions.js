import { useId } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Button from "components/backend/layout/PageHeader/utility/ActionButtons/Button";
import Dialog from "components/global/dialog";
import { useArchiveOrActivateGroup } from "components/frontend/reading-group/hooks";
import useActionSubmit from "hooks/useActionSubmit";
import { useAuthentication, useConfirmation } from "hooks";
import * as Styled from "./styles";

function MembershipActions({ readingGroup }) {
  const { t } = useTranslation();
  const { currentUser } = useAuthentication();
  const id = useId();
  const { confirm, confirmation } = useConfirmation();

  const membership =
    readingGroup.relationships.currentUserReadingGroupMembership;

  const { onClick: onArchiveClick, confirmation: archiveConfirmation } =
    useArchiveOrActivateGroup({ membership });

  const { submit } = useActionSubmit("/actions/reading-group-membership");

  // The action redirects rather than letting this page reload: a private
  // group's own loaders would fail once the user is no longer a member.
  function destroyMembership() {
    return submit("leave", {
      membershipId: membership.id,
      redirectTo: "/my/groups"
    });
  }

  if (!membership) return null;

  const archiveLabel = membership.links?.archive
    ? t("actions.archive_membership")
    : t("actions.activate_membership");

  const isCreator = currentUser?.id === readingGroup.attributes.creatorId;

  function onLeaveClick() {
    confirm({
      heading: t("messages.membership.leave_heading"),
      message: t("messages.membership.leave_message"),
      callback: async closeDialog => {
        try {
          await destroyMembership();
        } catch (error) {
          console.error("Failed to leave reading group:", error);
        } finally {
          closeDialog();
        }
      }
    });
  }

  const actions = [
    {
      onClick: onArchiveClick,
      icon: "archive24",
      label: archiveLabel,
      className: "utility-button__icon"
    },
    ...(!isCreator
      ? [
          {
            onClick: onLeaveClick,
            icon: "logout24",
            label: t("actions.leave_group"),
            className: "utility-button__icon"
          }
        ]
      : [])
  ];

  const labelId = `${id}-membership-actions-label`;

  return (
    <>
      {archiveConfirmation}
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <Styled.MembershipActions
        role="group"
        aria-labelledby={labelId}
        className="utility-button-group utility-button-group--inline"
      >
        <span id={labelId} className="screen-reader-text">
          {t("forms.manage_membership.title")}
        </span>
        {actions.map(action => (
          <Button key={action.icon} action={action} iconSize={24} />
        ))}
      </Styled.MembershipActions>
    </>
  );
}

MembershipActions.displayName = "ReadingGroup.Heading.MembershipActions";

MembershipActions.propTypes = {
  readingGroup: PropTypes.object.isRequired
};

export default MembershipActions;
