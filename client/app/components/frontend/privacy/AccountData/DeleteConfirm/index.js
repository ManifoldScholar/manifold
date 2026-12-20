import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNotifications, useAuthentication, useLogout } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";
import Form from "components/global/form";
import * as Styled from "./styles";

export default function DeleteConfirm() {
  const { currentUser } = useAuthentication();
  const { t } = useTranslation();
  const logout = useLogout();

  const [emailValue, setEmail] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const [errors, setErrors] = useState(null);

  const { addNotification } = useNotifications();
  // Logging out follows, which reloads everything anyway
  const { submit } = useActionSubmit("/actions/me", { revalidate: false });

  const deleteAndRedirect = async () => {
    try {
      await submit("destroy");
      addNotification({
        level: 0,
        id: `USER_DESTROYED_${currentUser.id}`,
        heading: t("forms.privacy.delete.confirmation_header"),
        body: t("forms.privacy.delete.confirmation_body", {
          name: currentUser?.attributes?.fullName
        }),
        expiration: 5000
      });
      logout();
    } catch (error) {
      console.error("Failed to delete account:", error);
      setErrors(
        error?.body?.errors || [{ detail: "Failed to delete account" }]
      );
    }
  };

  const handleDelete = e => {
    e.preventDefault();
    if (!(emailValue === currentUser?.attributes?.email))
      return setMismatch(true);
    setMismatch(false);
    deleteAndRedirect();
  };

  const mismatchErrorFormatted = [
    { detail: t("forms.privacy.delete.email_mismatch_error") }
  ];

  const visibleErrors = mismatch ? mismatchErrorFormatted : errors || [];

  return (
    <Styled.Box>
      <Styled.Header>{t("forms.privacy.delete.confirm_header")}</Styled.Header>
      <Styled.Instructions>
        {t("forms.privacy.delete.confirm_instructions")}
      </Styled.Instructions>
      <Styled.EmailWrapper>
        <Styled.InputWrapper className={mismatch ? "form-error" : undefined}>
          <Styled.EmailInput
            aria-label={t("forms.privacy.delete.email_placeholder")}
            aria-describedby="email-mismatch"
            placeholder={t("forms.privacy.delete.email_placeholder")}
            onChange={e => setEmail(e.target.value)}
          />
        </Styled.InputWrapper>
        <Styled.Button
          className="button-secondary button-secondary--outlined"
          type="button"
          onClick={handleDelete}
        >
          {t("forms.privacy.delete.confirm_button_label")}
        </Styled.Button>
      </Styled.EmailWrapper>
      <Form.InputError errors={visibleErrors} idForError="delete-account" />
    </Styled.Box>
  );
}

DeleteConfirm.displayName = "Frontend.Privacy.Account.DeleteConfirm";
