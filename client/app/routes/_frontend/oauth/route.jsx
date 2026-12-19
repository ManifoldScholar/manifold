import { redirect } from "react-router";
import { useTranslation } from "react-i18next";
import { tokensAPI } from "api";
import { authTokenHeaders } from "helpers/cookie/authToken";
import getRequestCookie from "helpers/cookie/request";
import { resolveAuthRedirect } from "helpers/authRedirect";
import FatalError from "components/global/FatalError";
import * as Styled from "./styles";

const AUTH_CODE_COOKIE = "_oauth_auth_code";

export const loader = async ({ request, url }) => {
  if (url.searchParams.get("error")) return { error: { status: 401 } };

  const authCode = getRequestCookie(request, AUTH_CODE_COOKIE);
  if (!authCode) return { error: { status: 401 } };

  let authToken;
  try {
    const user = await tokensAPI.createToken({ authCode });
    authToken = user?.meta?.authToken;
  } catch (e) {
    return { error: { status: e?.status ?? 500 } };
  }
  if (!authToken) return { error: { status: 500 } };

  throw redirect(resolveAuthRedirect(url.searchParams), {
    headers: authTokenHeaders(authToken)
  });
};

export default function OAuthRoute({ loaderData }) {
  const { t } = useTranslation();
  const error = loaderData?.error
    ? { ...loaderData.error, heading: t("errors.oauth.heading") }
    : null;

  return (
    <Styled.Section className="bg-neutral05">
      {error ? (
        <FatalError fatalError={{ error }} contained />
      ) : (
        <Styled.Container className="container">
          <Styled.Message>{t("messages.oauth.logging_in")}</Styled.Message>
        </Styled.Container>
      )}
    </Styled.Section>
  );
}
