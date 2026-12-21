import { useState, useCallback } from "react";
import EntitiesList, {
  Button,
  Search,
  ProjectRow
} from "components/backend/list/EntitiesList";
import { useAuthentication } from "hooks";
import Authorization from "helpers/authorization";
import { isEqual } from "lodash-es";
import { useTranslation } from "react-i18next";
import { useDashboardList, PROJECT_FILTER_PARAMS } from "./listParams";

export default function ProjectsList({ projects, projectsMeta }) {
  const [message, setMessage] = useState(null);
  const {
    values,
    searchParams,
    initialSearchParams,
    setParam,
    reset,
    setPageNumber
  } = useDashboardList("projects", PROJECT_FILTER_PARAMS);
  const authentication = useAuthentication();
  const { t } = useTranslation();

  const onReset = useCallback(() => {
    reset();
    setMessage("Search and filters reset.");
    setTimeout(() => setMessage(null), 1000);
  }, [reset]);

  const authorization = new Authorization();
  const canCreateProjects = authorization.authorizeAbility({
    authentication,
    entity: "project",
    ability: "create"
  });

  const noProjects =
    isEqual(searchParams, initialSearchParams) && canCreateProjects
      ? t("dashboard.empty_message_creator")
      : t("dashboard.empty_message_generic");

  if (!projects) return null;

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
          entities={projects}
          entityComponent={ProjectRow}
          entityComponentProps={{
            placeholderMode: "small"
          }}
          title={t("glossary.project_title_case", {
            count: projectsMeta?.pagination?.totalCount
          })}
          titleLink="/backend/projects"
          titleIcon="BEProject64"
          titleStyle="bar"
          titleTag="h2"
          showCount
          showCountInTitle
          unit={t("glossary.project", {
            count: projectsMeta?.pagination?.totalCount
          })}
          pagination={projectsMeta.pagination}
          paginationPadding={1}
          callbacks={{
            onPageClick: page => () => setPageNumber(page)
          }}
          emptyMessage={noProjects}
          search={
            <Search
              searchStyle="vertical"
              onReset={onReset}
              setParam={setParam}
              params={PROJECT_FILTER_PARAMS}
              values={values}
            />
          }
          buttons={[
            <Button
              path="/backend/projects/new"
              text={t("projects.add_button_label")}
              authorizedFor="project"
              authorizedTo="create"
              type="add"
            />
          ]}
        />
      </div>
    </div>
  );
}
