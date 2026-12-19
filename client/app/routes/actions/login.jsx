import i18n from "i18next";
import { tokensAPI, queryApi } from "api";
import getApiErrorMessage from "lib/react-router/helpers/getApiErrorMessage";

const getErrorMessage = status => {
  if (status >= 500) {
    return "The server was unreachable, or unable to fulfill your request.";
  }
  return "The username or password you entered is incorrect";
};

export async function action({ request }) {
  const data = await request.json();

  try {
    const result = await queryApi(tokensAPI.loginForm(data));

    if (result?.errors) {
      return { errors: result.errors };
    }

    const authToken = result?.meta?.authToken;
    if (!authToken) {
      return { errors: [{ detail: getErrorMessage(500) }] };
    }

    return { authToken, redirect: result.meta.redirect };
  } catch (error) {
    const status =
      error?.body?.errors?.[0]?.status ||
      error?.status ||
      error?.body?.status ||
      500;

    // The API explains why an account can't be linked, e.g. an expired token.
    if (data.accountLinkToken && status === 422) {
      const detail =
        getApiErrorMessage(error) ??
        i18n.t("forms.signin_overlay.account_link_error");
      return { errors: [{ detail }] };
    }

    return { errors: [{ detail: getErrorMessage(status) }] };
  }
}
