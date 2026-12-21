import { useEffect, useState } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  handleAuthenticationSuccess,
  handleAuthenticationFailure
} from "store/middleware/currentUserMiddleware";
import { tokensAPI } from "api";
import { resolveAuthRedirect } from "helpers/router/authRedirect";
import FatalError from "global/components/FatalError";
import BrowserCookieHelper from "helpers/cookie/Browser";
import * as Styled from "./styles";

export default function OAuth() {
  const { t } = useTranslation();
  const { search } = useLocation();
  const dispatch = useDispatch();
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [error, setError] = useState(null);

  const params = new URLSearchParams(search);
  const errorParam = params.get("error");

  useEffect(() => {
    if (errorParam) setError({ status: 401, headingKey: "errors.login.oauth" });
  }, [errorParam]);

  const cookieHelper = new BrowserCookieHelper();
  const authCode = cookieHelper.read("_oauth_auth_code");

  const redirectPath = resolveAuthRedirect(params);

  useEffect(() => {
    const loginUser = async () => {
      try {
        const user = await tokensAPI.createToken({ authCode });
        const { authToken } = user.meta;
        if (!authToken) {
          handleAuthenticationFailure(dispatch, {
            status: 500,
            destroyCookie: true
          });
          return Promise.resolve();
        }
        handleAuthenticationSuccess(dispatch, {
          authToken,
          user,
          setCookie: true
        });
        setShouldRedirect(true);
      } catch (e) {
        setError({ status: e.status, headingKey: "errors.login.oauth" });
      }
    };

    if (!errorParam) loginUser();
  }, [dispatch, errorParam, authCode]);

  if (shouldRedirect) return <Navigate to={redirectPath || "/"} replace />;

  return (
    <Styled.Section className="bg-neutral05">
      {error ? (
        <FatalError fatalError={{ error }} contained />
      ) : (
        <Styled.Container className="container">
          <Styled.Message>{t("messages.logging_in")}</Styled.Message>
        </Styled.Container>
      )}
    </Styled.Section>
  );
}

OAuth.displayName = "OAuth";
