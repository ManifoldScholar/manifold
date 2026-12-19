import { useEffect, useMemo } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import OAuthProviderButton from "../oauth/OAuthProviderButton";
import {
  useFetcher,
  useRevalidator,
  useLocation,
  useNavigate
} from "react-router";
import Notifications from "components/global/Notifications";
import Form from "components/global/form";
import { useSettings, useAccountLink } from "hooks";
import BrowserCookieHelper from "helpers/cookie/Browser";
import { resolveAuthRedirect } from "helpers/authRedirect";
import * as Styled from "./styles";
import * as SharedStyles from "../styles";

const cookie = new BrowserCookieHelper();

export default function LoginForm({
  handleViewChange,
  hideOverlay,
  willRedirect
}) {
  const { t } = useTranslation();
  const settings = useSettings();
  const {
    email: linkEmail,
    token: linkToken,
    error: linkParamError,
    isLinking
  } = useAccountLink();
  // The form session reopens when the model identity changes, so memoize it.
  const model = useMemo(() => (isLinking ? { email: linkEmail } : undefined), [
    isLinking,
    linkEmail
  ]);
  const {
    hideLocalLogin,
    identityProviders
  } = settings?.attributes?.authentication ?? {};
  const fetcher = useFetcher();
  const { revalidate } = useRevalidator();
  const location = useLocation();
  const navigate = useNavigate();

  const formatData = data => {
    // In link mode the email is fixed by the link and never user-supplied.
    if (isLinking) {
      return {
        email: linkEmail,
        password: data.password,
        accountLinkToken: linkToken
      };
    }
    return { email: data.email, password: data.password };
  };

  useEffect(() => {
    if (fetcher.data?.authToken) {
      cookie.write("authToken", fetcher.data.authToken);
      revalidate();
      if (isLinking && fetcher.data.redirect) {
        // The API tells us where the LTI launch was headed.
        navigate(resolveAuthRedirect(fetcher.data.redirect), { replace: true });
        return;
      }
      if (hideOverlay) hideOverlay();
      if (willRedirect) {
        const searchParams = new URLSearchParams(location?.search);
        const redirectUri = searchParams.get("redirect_uri");
        if (redirectUri) navigate(redirectUri);
      }
    }
  }, [
    fetcher.data,
    hideOverlay,
    revalidate,
    location?.search,
    willRedirect,
    navigate,
    isLinking
  ]);

  const submitErrors =
    fetcher.state !== "loading" ? fetcher.data?.errors : null;
  const errorList =
    submitErrors ?? (linkParamError ? [{ detail: linkParamError }] : []);

  // Shared by both branches below so OAuth-only setups still see it.
  const linkInstructions = isLinking && (
    <Styled.LinkInstructions>
      {t("forms.signin_overlay.account_link_instructions", {
        email: linkEmail
      })}
    </Styled.LinkInstructions>
  );

  return (
    <div>
      {willRedirect && (
        <Styled.NotificationsWrapper>
          <Notifications
            scope="authentication"
            style="drawer"
            animate={false}
            noDismiss
          />
        </Styled.NotificationsWrapper>
      )}
      <div>
        {!hideLocalLogin ? (
          <SharedStyles.Form
            fetcher={fetcher}
            action="/actions/login"
            formatData={formatData}
            model={model}
          >
            <>
              <Form.Header
                label={t("forms.signin_overlay.log_in")}
                styleType="primary"
              />
              {linkInstructions}
              <Form.FieldGroup>
                <Form.TextInput
                  focusOnMount={!isLinking}
                  isDisabled={isLinking}
                  inputType="email"
                  name="email"
                  id="login-email"
                  placeholder={t("forms.signin_overlay.email")}
                  inputMode="email"
                  label={t("forms.signin_overlay.email")}
                  autoComplete="email"
                  ariaRequired
                />
                <Form.TextInput
                  password
                  focusOnMount={isLinking}
                  name="password"
                  id="login-password"
                  placeholder={t("forms.signin_overlay.password")}
                  label={t("forms.signin_overlay.password")}
                  autoComplete="current-password"
                  ariaRequired
                />
              </Form.FieldGroup>
              <Form.InputError errors={errorList} />
              <input
                type="submit"
                className="button-secondary"
                value={t("forms.signin_overlay.log_in")}
              />
            </>
          </SharedStyles.Form>
        ) : (
          <Form.Header
            label={t("forms.signin_overlay.log_in")}
            styleType="primary"
          />
        )}
        {hideLocalLogin && (
          <>
            {linkInstructions}
            {/* Form.InputError doesn't depend on the form context. */}
            <Form.InputError errors={errorList} />
          </>
        )}
        {!!identityProviders?.length && (
          <Styled.OauthWrapper>
            {identityProviders.map(provider => (
              <OAuthProviderButton
                key={provider.name}
                provider={provider}
                icon="Privacy24"
              />
            ))}
          </Styled.OauthWrapper>
        )}
        {!hideLocalLogin && (
          <SharedStyles.LinksWrapper>
            <SharedStyles.ViewLink
              onClick={e => handleViewChange("password", e)}
            >
              {t("forms.signin_overlay.forgot_password")}
            </SharedStyles.ViewLink>
            {!isLinking && (
              <SharedStyles.ViewLink
                onClick={e => handleViewChange("terms", e)}
              >
                {t("forms.signin_overlay.need_account")}
              </SharedStyles.ViewLink>
            )}
          </SharedStyles.LinksWrapper>
        )}
      </div>
    </div>
  );
}

LoginForm.displayName = "Global.SignInUp.LoginForm";

LoginForm.propTypes = {
  handleViewChange: PropTypes.func,
  hideOverlay: PropTypes.func,
  willRedirect: PropTypes.bool
};
