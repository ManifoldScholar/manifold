import { useContext } from "react";
import { useTranslation } from "react-i18next";
import Navigation from "components/global/navigation";
import PressLogo from "components/global/PressLogo";
import navigation from "helpers/navigation";
import SetCSSProperty from "components/global/utility/SetCSSProperty";
import HeaderLogo from "components/global/atomic/HeaderLogo";
import Breadcrumbs, {
  BreadcrumbsContext
} from "components/global/atomic/Breadcrumbs";
import ProjectsToggle from "components/global/navigation/projects-dropdown/Toggle";
import ProjectsDropdown from "components/global/navigation/projects-dropdown";
import { useSettings, useAuthentication } from "hooks";
import { AppContext } from "app/contexts";

export default function LibraryHeader() {
  const { t } = useTranslation();
  const { breadcrumbs } = useContext(BreadcrumbsContext);
  const { pages } = useContext(AppContext);

  const authentication = useAuthentication();
  const settings = useSettings();

  if (!settings) return null;

  const pageToLinkAttrs = page => ({
    label: page.attributes.navTitle || page.attributes.title,
    newTab: page.attributes.openInNewTab,
    externalUrl: page.attributes.isExternalLink
      ? page.attributes.externalLink
      : null,
    path: !page.attributes.isExternalLink ? id => `/page/${id}` : null,
    id: !page.attributes.isExternalLink ? page.attributes.slug : null,
    matchType: "link"
  });
  const libraryLinks = () => {
    const routes = navigation.frontend(authentication, settings);

    const projectsLink = routes.find(l => l.path === "/projects");

    if (!projectsLink) return routes;

    if (settings.attributes.calculated?.hasProjectCollections) {
      projectsLink.dropdownContent = (
        <ProjectsDropdown links={projectsLink.children} />
      );
      projectsLink.toggle = ProjectsToggle;
    } else {
      projectsLink.dropdown = false;
    }

    const routesWithDropdown = routes.filter(l => l.path !== "/projects");
    routesWithDropdown.splice(1, 0, projectsLink);

    return routesWithDropdown;
  };

  const links = () => {
    const routes = libraryLinks();

    if (!pages) {
      return routes;
    }

    const pageLinks = pages
      .filter(page => page.attributes.showInHeader && !page.attributes.hidden)
      .map(pageToLinkAttrs);
    return [...routes, ...pageLinks];
  };

  const { libraryDisabled, homeRedirectUrl } = settings.attributes.general;
  const logoProps =
    libraryDisabled && homeRedirectUrl
      ? { as: "a", href: homeRedirectUrl }
      : { as: "Link", to: "/" };
  const logoUrl = settings.attributes.pressLogoStyles.medium;
  const mobileLogoUrl =
    settings.attributes.pressLogoMobileStyles.small ?? logoUrl;

  const offset = settings.attributes.theme.headerOffset;
  const navStyle = offset
    ? { position: "relative", top: parseInt(offset, 10) }
    : {};

  return (
    <>
      <div className="library-header library-header--light">
        <SetCSSProperty
          measurement="height"
          propertyName="--library-header-height"
        >
          <div className="library-header__inner">
            <HeaderLogo {...logoProps}>
              <>
                <span className="screen-reader-text">
                  {t("navigation.return_home")}
                </span>
                <PressLogo
                  url={logoUrl}
                  mobileUrl={mobileLogoUrl}
                  styles={settings.attributes.theme.logoStyles}
                  aria-hidden="true"
                />
              </>
            </HeaderLogo>
            <Navigation.Primary
              desktopStyle={navStyle}
              links={links()}
              mode="frontend"
            />
          </div>
        </SetCSSProperty>
      </div>
      <div className="header-border" />
      {breadcrumbs && <Breadcrumbs breadcrumbs={breadcrumbs} />}
    </>
  );
}

LibraryHeader.displayName = "Layout.LibraryHeader";
