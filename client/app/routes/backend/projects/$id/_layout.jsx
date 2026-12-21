import { Outlet, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { projectsAPI } from "api";
import authorize from "lib/react-router/loaders/authorize";
import loadEntity from "lib/react-router/loaders/loadEntity";
import Layout from "components/backend/layout";
import PageHeader from "components/backend/layout/PageHeader";
import HeadContent from "components/global/HeadContent";
import { RegisterBreadcrumbs } from "components/global/atomic/Breadcrumbs";
import { getProjectBreadcrumbs } from "helpers/breadcrumbs";
import Dialog from "components/global/dialog";
import navigation from "helpers/navigation";
import { useNotifications } from "hooks";
import useConfirmation from "hooks/useConfirmation";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const loader = async ({ params, context, url }) => {
  const project = await loadEntity({
    context,
    fetchFn: () => projectsAPI.show(params.id),
    url
  });
  // in this root project layout we check that the user has some access
  // the grouped child route layouts use useAuthorizeRoute to narrow
  // this check without refetching the project
  await authorize({
    url,
    context,
    entity: project,
    ability: [
      "update",
      "manageResources",
      "manageResourceCollections",
      "manageTexts"
    ]
  });
  return project;
};

export const action = intentAction({
  destroy: {
    mutation: ({ params }) => projectsAPI.destroy(params.id),
    redirectTo: () => "/backend/projects/all"
  }
});

export default function ProjectDetailLayout({ loaderData: project }) {
  const { t } = useTranslation();
  const location = useLocation();
  const { confirm, confirmation } = useConfirmation();
  const { addNotification } = useNotifications();

  const { submit } = useActionSubmit();

  const handleDelete = () => {
    confirm({
      heading: t("modals.delete_project"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        try {
          await submit("destroy");
          addNotification({
            level: 0,
            id: `PROJECT_DESTROYED_${project.id}`,
            heading: t("notifications.project_delete"),
            body: t("notifications.delete_entity_body", {
              title: project?.attributes?.titlePlaintext
            }),
            expiration: 5000
          });
        } catch {
          closeDialog();
          addNotification({
            level: 2,
            id: `PROJECT_DESTROY_FAILED_${project.id}`,
            heading: t("notifications.delete_failure", {
              entity: project?.attributes?.titlePlaintext
            }),
            body: t("notifications.delete_failure_body"),
            expiration: 5000
          });
        }
      }
    });
  };

  const utility = [
    {
      label: "actions.view",
      path: `/projects/${project.attributes.slug}`,
      icon: "eyeOpen32"
    },
    {
      label: "actions.delete",
      authorize: "delete",
      icon: "delete32",
      onClick: handleDelete
    }
  ];

  const isJournalIssue = project.attributes.isJournalIssue;
  const breadcrumbs = getProjectBreadcrumbs(
    project,
    location.state,
    isJournalIssue,
    t
  );
  const subpage = location.pathname.split("/")[4]?.replace("-", "_");

  const parentProps = isJournalIssue
    ? {
        parentTitle: project.relationships.journal.attributes.titleFormatted,
        parentSubtitle: project.relationships.journal.attributes.subtitle,
        parentId: project.relationships.journal.id,
        issues: project.attributes.journalIssuesNav
      }
    : {};

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      {subpage && (
        <HeadContent
          title={`${t(`titles.${subpage}`)} | ${
            project.attributes.titlePlaintext
          } | ${t("common.admin")}`}
          appendDefaultTitle
        />
      )}
      <RegisterBreadcrumbs breadcrumbs={breadcrumbs ?? []} />
      <PageHeader
        type={isJournalIssue ? "issue" : "project"}
        title={project.attributes.titleFormatted}
        subtitle={project.attributes.subtitle}
        texts={project.attributes.textsNav}
        actions={utility}
        secondaryLinks={navigation.project(project)}
        {...parentProps}
      />
      <Layout.BackendPanel
        sidebar={
          <Layout.SecondaryNav
            links={navigation.project(project)}
            panel
            ariaLabel={t("projects.settings")}
          />
        }
      >
        <div>
          <Outlet context={project} />
        </div>
      </Layout.BackendPanel>
    </>
  );
}
