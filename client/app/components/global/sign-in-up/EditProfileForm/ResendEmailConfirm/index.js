import { useCallback } from "react";
import PropTypes from "prop-types";
import { useNotifications } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";
import { useTranslation } from "react-i18next";

export default function ResendEmailConfirmation({ id, hideOverlay }) {
  const { t } = useTranslation();
  const { submit } = useActionSubmit("/actions/users");

  const { addNotification } = useNotifications();

  const onClick = useCallback(
    async e => {
      e.preventDefault();

      try {
        await submit("resendEmailConfirmation", { id });
        addNotification({
          level: 0,
          id: `CURRENT_USER_VERIFICATION_EMAIL_SENT`,
          heading: t("forms.signin_overlay.email_success_notification"),
          expiration: 3000
        });
        if (hideOverlay) hideOverlay();
      } catch {
        if (hideOverlay) hideOverlay();
      }
    },
    [id, submit, addNotification, t, hideOverlay]
  );

  return (
    <button
      className="button-secondary button-secondary--outlined button-secondary--color-white"
      onClick={onClick}
    >
      {t("forms.signin_overlay.resend_verification")}
    </button>
  );
}

ResendEmailConfirmation.displayName =
  "Global.SignInUp.EditProfileForm.ResendEmailConfirm";

ResendEmailConfirmation.propTypes = {
  id: PropTypes.string,
  hideOverlay: PropTypes.func
};
