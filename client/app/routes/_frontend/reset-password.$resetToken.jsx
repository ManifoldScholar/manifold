import { useTranslation } from "react-i18next";
import { redirect, useSubmit } from "react-router";
import i18n from "i18next";
import { passwordsAPI, tokensAPI, queryApi } from "api";
import handleActionError from "lib/react-router/helpers/handleActionError";
import getApiErrorMessage from "lib/react-router/helpers/getApiErrorMessage";
import { resolveAuthRedirect } from "helpers/authRedirect";
import { authTokenHeaders } from "helpers/cookie/authToken";
import GlobalForm from "components/global/form/Container";
import Form from "components/global/form";
import HeadContent from "components/global/HeadContent";

const ACCOUNT_LINK_ERROR = "forms.signin_overlay.account_link_error";

export const action = async ({ request, params, context, url }) => {
  const data = await request.json();
  const { password, passwordConfirmation } = data.attributes ?? {};
  const accountLinkToken =
    url.searchParams.get("account_link_token") ?? undefined;

  let email;
  try {
    const result = await queryApi(
      passwordsAPI.update(
        password,
        passwordConfirmation,
        params.resetToken,
        accountLinkToken
      ),
      context
    );
    if (result?.errors) return { errors: result.errors };
    email = result?.data?.attributes?.email;
  } catch (error) {
    return handleActionError(error, "Failed to reset password");
  }

  // The reset token is spent by now. Log the user in with the new password.
  let meta;
  let loginError;
  try {
    const result = await queryApi(
      tokensAPI.loginForm({ email, password, accountLinkToken }),
      context
    );
    meta = result?.meta;
  } catch (error) {
    loginError = error;
  }

  if (meta?.authToken) {
    throw redirect(
      accountLinkToken ? resolveAuthRedirect(meta.redirect) : "/",
      {
        headers: authTokenHeaders(meta.authToken)
      }
    );
  }

  if (!accountLinkToken) throw redirect("/login");

  // A failed link can't be retried here. Send the user to the login view with
  // their new password to try again.
  const query = new URLSearchParams({
    account_link: email,
    account_link_token: accountLinkToken,
    account_link_error:
      getApiErrorMessage(loginError) ?? i18n.t(ACCOUNT_LINK_ERROR)
  });
  throw redirect(`/login?${query}`);
};

export default function PasswordResetRoute({ actionData }) {
  const { t } = useTranslation();
  const submit = useSubmit();
  const errors = actionData?.errors || [];

  return (
    <>
      <HeadContent title={t("forms.password_reset.title")} appendDefaultTitle />
      <section>
        <div className="container">
          <GlobalForm.Form
            submit={submit}
            errors={errors}
            model={{ attributes: {} }}
            className="form-primary"
          >
            <Form.Header
              styleType="primary"
              label={t("forms.password_reset.title")}
            />
            <Form.FieldGroup>
              <Form.Input
                type="password"
                name="attributes[password]"
                id="reset-password"
                placeholder={t("forms.password_reset.new_placeholder")}
                aria-describedby="reset-password-error"
                idForError="reset-password-error"
                label={t("forms.password_reset.new")}
                wide
              />
              <Form.Input
                type="password"
                id="reset-password-confirmation"
                placeholder={t("forms.password_reset.confirm_placeholder")}
                aria-describedby="reset-password-confirmation-error"
                name="attributes[passwordConfirmation]"
                idForError="reset-password-confirmation-error"
                label={t("forms.password_reset.confirm")}
                wide
              />
              <Form.Errorable name="attributes[resetToken]" errors={errors}>
                <input
                  className="button-secondary"
                  type="submit"
                  value={t("forms.password_reset.submit_reset")}
                />
              </Form.Errorable>
            </Form.FieldGroup>
          </GlobalForm.Form>
        </div>
      </section>
    </>
  );
}
