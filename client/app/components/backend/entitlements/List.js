import { useParams, Link } from "react-router";
import { useTranslation, Trans } from "react-i18next";
import useActionSubmit from "hooks/useActionSubmit";
import EntitiesList, {
  Button,
  Search,
  EntitlementRow
} from "components/backend/list/EntitiesList";
import { useListQueryParams, useFocusAfterRemoval } from "hooks";

const PER_PAGE = 20;

const INIT_SEARCH_PROPS = {
  params: [{ label: "Search...", name: "keyword" }],
  values: { keyword: "" }
};

function EntitlementsList({
  entity,
  preList,
  entities: entitlements,
  meta: entitlementsMeta
}) {
  const { t } = useTranslation();
  const { id: active } = useParams();

  const { searchProps } = useListQueryParams({
    initSize: PER_PAGE,
    initSearchProps: INIT_SEARCH_PROPS
  });

  const { submit } = useActionSubmit("/actions/entitlements");

  const { listRef, rememberRemoval } = useFocusAfterRemoval(entitlements);

  const onDelete = async entitlement => {
    rememberRemoval(entitlement.id);
    await submit("destroy", { id: entitlement.id });
  };

  if (!entitlements || !entitlementsMeta || !entity) return null;

  const basePath = entity.type === "journals" ? "journals" : "projects";
  const newUrl = `/backend/${basePath}/${entity.id}/access/entitlements/new`;

  const instructions = (
    <Trans
      i18nKey={
        entity.type === "journals"
          ? "entitlements.instructions_journal"
          : "entitlements.instructions_project"
      }
      values={{ gid: entity.attributes.entitlementSubjectUrl }}
      components={[
        <span />,
        <span className="entitlement-gid" />,
        <br />,
        <Link to="/backend/records/user-groups" />
      ]}
    />
  );

  return (
    <section>
      <EntitiesList
        wrapperRef={listRef}
        title={t("entitlements.header", {
          entity: entity.type.slice(0, -1)
        })}
        instructions={instructions}
        titleStyle="section"
        preList={preList}
        entities={entitlements}
        entityComponent={EntitlementRow}
        entityComponentProps={{
          active,
          onDelete
        }}
        showCount
        paginationStyle="normal"
        pagination={entitlementsMeta.pagination}
        unit={t("glossary.entitlement", {
          count: entitlementsMeta.pagination.totalCount
        })}
        buttons={[
          <Button
            path={newUrl}
            text={t("entitlements.button_label")}
            type="add"
            authorizedTo="update"
            authorizedFor={entity}
          />
        ]}
        search={<Search {...searchProps} />}
      />
    </section>
  );
}

EntitlementsList.displayName = "Entitlements.List";

export default EntitlementsList;
