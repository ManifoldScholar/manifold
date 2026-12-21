import { useTranslation } from "react-i18next";
import Body from "../Confirm/ConfirmModalBody";
import useActionSubmit from "hooks/useActionSubmit";

export default function GenerateNewPassword({ user, resolve, setConfirm }) {
  const { t } = useTranslation();

  const { submit } = useActionSubmit("/actions/users");

  const handleReset = e => {
    e.preventDefault();
    submit("generatePassword", { id: user.id }).then(() => {
      resolve();
    });
  };

  return (
    <Body
      heading={t("modals.reset_password")}
      message={t("modals.confirm_body")}
      resolve={handleReset}
      reject={() => setConfirm(false)}
      id="reset-confirm"
    />
  );
}
