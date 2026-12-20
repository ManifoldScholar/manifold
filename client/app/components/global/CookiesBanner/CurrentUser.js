import { useCallback, useState } from "react";
import { Link } from "react-router";
import { useAuthentication, useSettings } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";
import NarrowBanner from "./NarrowBanner";

export default function CurrentUserBanner() {
  const { currentUser } = useAuthentication();
  const { consentNeededManifoldAnalytics, consentNeededGoogleAnalytics } =
    currentUser?.attributes ?? {};

  const settings = useSettings();
  const { manifoldAnalyticsEnabled, googleAnalyticsEnabled } =
    settings?.attributes?.calculated ?? {};

  // The reloaded current user no longer needs asking, so the banner goes
  const { submit } = useActionSubmit("/actions/me");

  const [errors, setErrors] = useState(null);

  const acceptAll = useCallback(async () => {
    const args = {
      consentManifoldAnalytics: !manifoldAnalyticsEnabled ? null : true,
      consentGoogleAnalytics: !googleAnalyticsEnabled ? null : true
    };

    try {
      await submit("update", { attributes: args });
    } catch (error) {
      setErrors(error.body.errors);
    }
  }, [submit, googleAnalyticsEnabled, manifoldAnalyticsEnabled]);

  if (!(consentNeededGoogleAnalytics || consentNeededManifoldAnalytics))
    return null;

  const message = settings?.attributes?.stringCookiesBannerCopyFormatted;

  return (
    <NarrowBanner
      message={message}
      acceptAll={acceptAll}
      settingsLinkProps={{ as: Link, to: "/privacy" }}
      error={!!errors}
    />
  );
}

CurrentUserBanner.displayName = "Global.CookiesBanner.CurrentUser";
