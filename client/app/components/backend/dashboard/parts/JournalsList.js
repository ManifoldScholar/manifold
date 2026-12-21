import { useState, useCallback } from "react";
import EntitiesList, {
  Button,
  Search,
  JournalRow
} from "components/backend/list/EntitiesList";
import { useTranslation } from "react-i18next";
import { useDashboardList, JOURNAL_FILTER_PARAMS } from "./listParams";

export default function JournalsList({ journals, journalsMeta }) {
  const [message, setMessage] = useState(null);
  const { values, setParam, reset, setPageNumber } = useDashboardList(
    "journals",
    JOURNAL_FILTER_PARAMS
  );
  const { t } = useTranslation();

  const onReset = useCallback(() => {
    reset();
    setMessage("Search and filters reset.");
    setTimeout(() => setMessage(null), 1000);
  }, [reset]);

  if (!journals) return null;

  return (
    <div className="dashboard-panel">
      <div
        role="status"
        aria-live="polite"
        aria-atomic
        className="screen-reader-text"
      >
        {message}
      </div>
      <div className="panel">
        <EntitiesList
          entities={journals}
          entityComponent={JournalRow}
          entityComponentProps={{
            placeholderMode: "small"
          }}
          title={t("glossary.journal_title_case", {
            count: journalsMeta?.pagination?.totalCount
          })}
          titleLink="/backend/journals"
          titleIcon="Journals64"
          titleStyle="bar"
          titleTag="h2"
          showCount
          showCountInTitle
          unit={t("glossary.journal", {
            count: journalsMeta?.pagination?.totalCount
          })}
          pagination={journalsMeta.pagination}
          paginationPadding={1}
          callbacks={{
            onPageClick: page => () => setPageNumber(page)
          }}
          search={
            <Search
              searchStyle="vertical"
              onReset={onReset}
              setParam={setParam}
              params={JOURNAL_FILTER_PARAMS}
              values={values}
            />
          }
          buttons={[
            <Button
              path="/backend/journals/new"
              text={t("journals.add_button_label")}
              authorizedFor="journal"
              authorizedTo="create"
              type="add"
            />
          ]}
        />
      </div>
    </div>
  );
}
