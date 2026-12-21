import { useCallback, useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";
import Form from "components/global/form";
import { useNotifications, useAccountLink } from "hooks";
import * as SharedStyles from "../styles";

export default function ForgotPasswordForm({ handleViewChange, hideOverlay }) {
  const { t } = useTranslation();
  const fetcher = useFetcher();

  const { email: linkEmail, token: linkToken, isLinking } = useAccountLink();

  const { addNotification } = useNotifications();
  const submittedEmailRef = useRef("");
  // The form session reopens when the model identity changes, so memoize it.
  const model = useMemo(() => (isLinking ? { email: linkEmail } : undefined), [
    isLinking,
    linkEmail
  ]);

  const formatData = useCallback(
    data => {
      // In link mode the API sources the email from the pending link, and the
      // email is fixed rather than user-supplied.
      const email = isLinking ? linkEmail : data.email;
      submittedEmailRef.current = email ?? "";
      return isLinking ? { email, accountLinkToken: linkToken } : { email };
    },
    [isLinking, linkEmail, linkToken]
  );

  useEffect(() => {
    if (fetcher.data?.success) {
      addNotification({
        level: 0,
        id: "PASSWORD_RESET_SENT",
        heading: t("forms.signin_overlay.send_reset_success", {
          email: submittedEmailRef.current || "your email"
        }),
        expiration: 3000
      });
      if (hideOverlay) hideOverlay();
    }
  }, [fetcher.data, hideOverlay, addNotification, t]);

  return (
    <div>
      <SharedStyles.Form
        fetcher={fetcher}
        action="/actions/forgot-password"
        formatData={formatData}
        model={model}
      >
        <Form.Header
          styleType="primary"
          label={t("forms.signin_overlay.reset_password")}
        />
        <Form.TextInput
          focusOnMount
          isDisabled={isLinking}
          name="email"
          inputType="email"
          id="password-forgot-email"
          placeholder={t("forms.signin_overlay.email")}
          aria-describedby="password-forgot-email-error"
          label={t("forms.signin_overlay.email")}
          autoComplete="email"
        />
        <Form.InputError
          errors={
            fetcher.data?.errors && fetcher.state !== "loading"
              ? fetcher.data.errors
              : []
          }
        />
        <input
          className="button-secondary button-secondary--with-room"
          type="submit"
          value={t("forms.signin_overlay.send_password_reset")}
        />
      </SharedStyles.Form>
      <SharedStyles.LinksWrapper>
        <SharedStyles.ViewLink onClick={e => handleViewChange("login", e)}>
          {t("forms.signin_overlay.remember_password")}
        </SharedStyles.ViewLink>
        {!isLinking && (
          <SharedStyles.ViewLink onClick={e => handleViewChange("terms", e)}>
            {t("forms.signin_overlay.need_account")}
          </SharedStyles.ViewLink>
        )}
      </SharedStyles.LinksWrapper>
    </div>
  );
}

ForgotPasswordForm.displayName = "Global.SignInUp.ForgotPasswordForm";

ForgotPasswordForm.propTypes = {
  handleViewChange: PropTypes.func,
  hideOverlay: PropTypes.func
};
