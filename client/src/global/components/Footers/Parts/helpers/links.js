import lh from "helpers/linkHandler";
import compact from "lodash/compact";

function visiblePages(pages = []) {
  return pages.filter(p => {
    return p.attributes.showInFooter && !p.attributes.hidden;
  });
}

function sortedPages(pages = []) {
  const out = [];
  pages.map(page => {
    return page.attributes.purpose === "supplemental_content"
      ? out.unshift(page)
      : out.push(page);
  });
  return out;
}

export function manifoldLinks({ t }) {
  const links = [
    {
      to: lh.link("frontendProjectsAll"),
      title: t("glossary.project_title_case_other")
    },
    {
      to: lh.link("frontend"),
      title: t("titles.home")
    }
  ];
  return links;
}

export function pageLinks({ pages }) {
  const collection = sortedPages(visiblePages(pages || []));
  return collection.map(page => {
    const {
      navTitle,
      title: pageTitle,
      openInNewTab,
      slug,
      isExternalLink,
      externalLink
    } = page.attributes;
    const title = navTitle || pageTitle;
    const to = isExternalLink ? null : lh.link("frontendPage", slug);
    const href = isExternalLink ? externalLink : null;
    return { title, to, openInNewTab, href };
  });
}

export function authenticationLink({
  authentication: { authenticated },
  commonActions,
  t
}) {
  if (authenticated)
    return {
      onClick: commonActions.logout,
      title: t("navigation.user.log_out")
    };
  return {
    onClick: commonActions.toggleSignInUpOverlay,
    title: t("navigation.user.log_in")
  };
}

export function emailLink({ settings, t }) {
  if (!settings || !settings.attributes.general.contactEmail) return null;
  return {
    title: t("titles.email"),
    to: lh.link("frontendContact"),
    icon: "socialEmail32"
  };
}

export function socialLinks({ settings, t }) {
  return compact([emailLink({ settings, t })]);
}

export default function defaultLinks(props) {
  const { pages } = props;
  const links = [authenticationLink(props)];
  return links
    .concat(manifoldLinks(props))
    .concat(pageLinks({ pages }))
    .concat(socialLinks(props));
}
