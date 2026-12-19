import { useState, useEffect, useCallback, useMemo } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import classNames from "classnames";
import { NavLink, useLocation } from "react-router";
import SearchMenu from "components/global/search/menu";
import UserMenuButton from "components/global/UserMenuButton";
import UserMenuBody from "components/global/UserMenuBody";
import UIPanel from "components/global/UIPanel";
import DisclosureNavigationMenu from "components/global/atomic/DisclosureNavigationMenu";
import Authorize from "components/hoc/Authorize";
import {
  useShowJournalsActive,
  useSettings,
  useLogout,
  useFrontendMode,
  useAuthentication
} from "hooks";

export default function NavigationStatic({
  links,
  backendButton,
  mode,
  exact = false,
  style,
  darkTheme
}) {
  const { t } = useTranslation();
  const context = useFrontendMode();
  const { currentUser } = useAuthentication();
  const journalIsActive = useShowJournalsActive();
  const logout = useLogout();
  const location = useLocation();
  const settings = useSettings();

  const [activePanel, setActivePanel] = useState(null);

  // Close panels on navigation (replaces Redux router middleware behavior)
  useEffect(() => {
    setActivePanel(null);
  }, [location.pathname]);

  const togglePanel = useCallback(
    panel => setActivePanel(prev => (prev === panel ? null : panel)),
    []
  );
  const hidePanel = useCallback(() => setActivePanel(null), []);

  const searchOpen = activePanel === "search";
  const userOpen = activePanel === "user";

  const panelCallbacks = useMemo(
    () => ({
      toggleSearchPanel: () => togglePanel("search"),
      hideSearchPanel: hidePanel,
      toggleUserPanel: () => togglePanel("user"),
      hideUserPanel: hidePanel,
      logout
    }),
    [togglePanel, hidePanel, logout]
  );

  const userMenuClasses = classNames({
    "user-nav": true,
    "show-82": mode === "frontend",
    "show-100": mode === "backend",
    "user-nav--dark": darkTheme
  });

  const siteNavClasses = classNames({
    "site-nav": true,
    "show-82": mode === "frontend",
    "show-100": mode === "backend",
    "site-nav--backend": mode === "backend"
  });

  const hasLinks = links && links.length > 0;

  if (!settings) return null;

  const isLibraryDisabled = settings.attributes.general.libraryDisabled;

  const {
    defaultIdentityProvider,
    identityProviders
  } = settings.attributes.authentication ?? {};
  const defaultIdpUrl = identityProviders?.find(
    idp => idp.name === defaultIdentityProvider
  )?.url;

  const pathForLink = link => {
    if (typeof link.path === "function") {
      return link.path(link.id);
    }
    return link.path;
  };

  const renderExternalLink = link => {
    return (
      <a
        href={link.externalUrl}
        target={link.newTab ? "_blank" : null}
        rel="noopener noreferrer"
        className="site-nav__link"
      >
        {link.label}
      </a>
    );
  };

  const getClassNameForLink = link => {
    let baseClassName = "site-nav__link";
    let shouldShowActive = true;

    if (typeof journalIsActive !== "boolean") {
      if (link.label.includes("projects")) {
        shouldShowActive = false;
      }
    } else if (journalIsActive) {
      if (link.label.includes("projects")) {
        shouldShowActive = false;
      } else if (link.label.includes("journals")) {
        baseClassName = "site-nav__link site-nav__link--active";
        shouldShowActive = false;
      }
    }

    return ({ isActive }) => {
      if (!shouldShowActive) {
        return baseClassName;
      }
      return classNames(baseClassName, {
        "site-nav__link--active": isActive
      });
    };
  };

  const renderManifoldLink = link => {
    const path = pathForLink(link);
    const linkEnd = path === "/" ? true : exact;
    return (
      <NavLink
        to={path}
        end={linkEnd}
        target={link.newTab ? "_blank" : null}
        className={getClassNameForLink(link)}
      >
        {t(link.label)}
      </NavLink>
    );
  };

  const renderStaticItem = (link, index) => {
    if (link.hideInNav) return null;
    if (link.dropdown) {
      const Toggle = link.toggle;
      return (
        <li key={`${link.label}-${index}`} className="site-nav__item">
          <DisclosureNavigationMenu
            key={`${link.label}-${index}`}
            disclosure={
              <Toggle
                link={link}
                index={index}
                journalIsActive={journalIsActive}
              />
            }
          >
            {link.dropdownContent}
          </DisclosureNavigationMenu>
        </li>
      );
    }
    return (
      <li key={`${link.label}-${index}`} className="site-nav__item">
        {link.path ? renderManifoldLink(link) : renderExternalLink(link)}
      </li>
    );
  };

  const renderSearch = () => {
    if (mode === "backend") return null;

    const scopeToProject =
      context.isStandalone || Boolean(isLibraryDisabled && context.project);

    const description = scopeToProject
      ? t("search.description_project_scope")
      : t("search.description_full_scope");
    const projectId = scopeToProject ? context.project.id : null;

    return (
      <li className="user-nav__item">
        <SearchMenu.Button
          toggleSearchMenu={() => togglePanel("search")}
          active={searchOpen}
          className="user-nav__button user-nav__button--search"
        />
        <UIPanel
          id="search"
          visibility={{ search: searchOpen }}
          bodyComponent={SearchMenu.Body}
          bodyClassName="search-menu"
          searchType={projectId ? "project" : "library"}
          projectId={projectId}
          initialState={{
            keyword: ""
          }}
          description={description}
          hidePanel={hidePanel}
          afterSubmit={hidePanel}
        />
      </li>
    );
  };

  const renderUserMenu = () => {
    return (
      <nav className={userMenuClasses}>
        <ul
          aria-label={t("navigation.user_links")}
          style={style}
          className="user-nav__list"
        >
          {backendButton && (
            <li className="user-nav__item user-nav__item--align-center">
              {backendButton}
            </li>
          )}
          {renderSearch()}
          <li className="user-nav__item">
            {defaultIdpUrl && !currentUser ? (
              <a className="mode-button" href={defaultIdpUrl}>
                {t("forms.signin_overlay.log_in")}
              </a>
            ) : (
              <DisclosureNavigationMenu
                visible={userOpen}
                disclosure={<UserMenuButton />}
                callbacks={panelCallbacks}
                onBlur={hidePanel}
                context={mode}
              >
                <UserMenuBody />
              </DisclosureNavigationMenu>
            )}
          </li>
        </ul>
      </nav>
    );
  };

  const renderSiteNav = () => {
    return (
      <nav className={siteNavClasses} aria-label={t("navigation.primary")}>
        <ul
          aria-label={t("navigation.page_links")}
          style={style}
          className="site-nav__list"
        >
          {links.map((link, index) => {
            if (link.ability || link.kind)
              return (
                <Authorize
                  key={`${pathForLink(link)}-wrapped`}
                  entity={link.entity}
                  ability={link.ability}
                  kind={link.kind}
                >
                  {renderStaticItem(link, index)}
                </Authorize>
              );
            return renderStaticItem(link, index);
          })}
        </ul>
      </nav>
    );
  };

  return (
    <>
      {hasLinks && renderSiteNav()}
      {renderUserMenu()}
    </>
  );
}

NavigationStatic.displayName = "Navigation.Static";

NavigationStatic.propTypes = {
  links: PropTypes.array,
  backendButton: PropTypes.oneOfType([PropTypes.func, PropTypes.element]),
  mode: PropTypes.oneOf(["backend", "frontend"]).isRequired,
  exact: PropTypes.bool,
  style: PropTypes.object,
  darkTheme: PropTypes.bool
};
