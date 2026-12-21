import { useTranslation } from "react-i18next";
import { useOutletContext, useNavigate } from "react-router";
import { collaboratorsAPI, textsAPI } from "api";
import OutletWithDrawers from "components/global/router/OutletWithDrawers";
import EntitiesList, {
  Button,
  ContributorRow
} from "components/backend/list/EntitiesList";
import Authorization from "helpers/authorization";
import Dialog from "components/global/dialog";
import { useFocusAfterRemoval } from "hooks";
import useConfirmation from "hooks/useConfirmation";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

const authorization = new Authorization();

/* Rows are keyed by maker, not the flattened-collaborator id that `entity.id` returns */
const getMakerId = collaborator => collaborator.relationships?.maker?.id;

export const action = intentAction({
  removeMaker: ({ data, params }) =>
    collaboratorsAPI.destroy("texts", params.id, { maker: data.makerId }),
  reorder: ({ data, params }) =>
    textsAPI.update(params.id, {
      attributes: {},
      relationships: { collaborators: { data: data.collaborators } }
    })
});

export default function TextCollaboratorsLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const text = useOutletContext();
  const { confirm, confirmation } = useConfirmation();

  const closeUrl = `/backend/projects/text/${text.id}/collaborators`;

  const canUpdate = authorization.authorizeAbility({
    entity: text?.relationships?.project,
    ability: "updateMakers"
  });

  const { submit } = useActionSubmit();

  const { listRef, rememberRemoval } = useFocusAfterRemoval(
    text?.relationships?.flattenedCollaborators,
    { getId: getMakerId }
  );

  const onDelete = makerId => {
    confirm({
      heading: t("modals.remove_contributor"),
      callback: async closeDialog => {
        rememberRemoval(makerId);
        await submit("removeMaker", { makerId });
        closeDialog();
      }
    });
  };

  const onReorder = async (_change, flattenedCollaborators) => {
    const data = flattenedCollaborators
      .map(fc =>
        fc.attributes.collaborators.map(c => ({
          id: c,
          type: "collaborators"
        }))
      )
      .flat();

    // The page reloads afterwards, so a failed reorder snaps back
    await submit("reorder", { collaborators: data }).catch(() => {});
  };

  const onEdit = id => {
    navigate(`/backend/projects/text/${text.id}/collaborators/${id}`);
  };

  return (
    <section>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <OutletWithDrawers drawerProps={{ closeUrl }} context={text} />
      <EntitiesList
        className="full-width"
        wrapperRef={listRef}
        title={t("projects.contributors_header")}
        titleStyle="bar"
        titleTag="h2"
        callbacks={{ onReorder }}
        sortableStyle="tight"
        entityComponent={ContributorRow}
        entityComponentProps={canUpdate ? { onDelete, onEdit } : null}
        entities={text?.relationships?.flattenedCollaborators ?? []}
        buttons={
          canUpdate
            ? [
                <Button
                  path={`/backend/projects/text/${text.id}/collaborators/new`}
                  type="add"
                  text={t("projects.add_contributor_label")}
                />
              ]
            : []
        }
      />
    </section>
  );
}
