import { useCallback } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Issue from "backend/components/issue";
import Layout from "backend/components/layout";
import { journalIssuesAPI } from "api";
import { useFetch, useApiCallback, useNotification } from "hooks";
import withConfirmation from "hoc/withConfirmation";
import lh from "helpers/linkHandler";

function JournalIssueEdit({ confirm }) {
  const { t } = useTranslation();
  const { issueId } = useParams();
  const navigate = useNavigate();
  const { refreshIssues, closeUrl, journal } = useOutletContext() || {};

  const { data: journalIssue } = useFetch({
    request: [journalIssuesAPI.show, issueId],
    condition: !!issueId
  });

  const destroy = useApiCallback(journalIssuesAPI.destroy, {
    removes: journalIssue
  });

  const notifyDestroy = useNotification(i => ({
    level: 0,
    id: `JOURNAL_ISSUE_DESTROYED_${i.id}`,
    heading: t("notifications.issue_delete"),
    body: t("notifications.issue_delete_body", {
      number: i?.attributes?.number
    }),
    expiration: 5000
  }));

  const refreshAndRedirect = useCallback(() => {
    if (refreshIssues) refreshIssues();
    navigate(closeUrl, { state: { keepNotifications: false } });
  }, [navigate, closeUrl, refreshIssues]);

  const destroyAndRedirect = useCallback(() => {
    const redirect = () =>
      navigate(lh.link("backendJournalIssues", journal?.id));
    destroy(journalIssue.id).then(
      () => {
        notifyDestroy(journalIssue);
        redirect();
      },
      () => redirect()
    );
  }, [destroy, navigate, journal?.id, journalIssue, notifyDestroy]);

  const onDelete = useCallback(() => {
    const heading = t("modals.delete_issue");
    const message = t("modals.confirm_body");
    if (confirm) {
      confirm(heading, message, destroyAndRedirect);
    }
  }, [destroyAndRedirect, confirm, t]);

  if (!journalIssue || !journal) return null;

  const buttons = [
    {
      onClick: onDelete,
      label: t("actions.delete"),
      icon: "delete32",
      className: "utility-button__icon--notice"
    }
  ];

  return (
    <div>
      <Layout.DrawerHeader title={t("issues.edit_header")} buttons={buttons} />
      <Issue.Form
        model={journalIssue}
        journalId={journal.id}
        onSuccess={refreshAndRedirect}
      />
    </div>
  );
}

export default withConfirmation(JournalIssueEdit);
