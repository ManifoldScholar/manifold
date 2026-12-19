import React from "react";
import { Link } from "react-router";
import { Trans, useTranslation } from "react-i18next";
import Warning from "components/frontend/content-block/parts/Warning/Warning";
import EntityCollection from "../EntityCollection";

export default function JournalSummaryEmpty({ journalSlug }) {
  const { t } = useTranslation();
  const body = (
    <Trans
      i18nKey="messages.empty_journal_body"
      components={[
        <Link to={`/backend/journals/${journalSlug}/volumes`} />,
        <Link to={`/backend/journals/${journalSlug}/issues`} />
      ]}
    />
  );
   
  return (
    <EntityCollection
      BodyComponent={() => (
        <Warning
          icon="warningSign64"
          heading={t("messages.empty_journal_heading")}
          body={body}
        />
      )}
    />
  );
}
