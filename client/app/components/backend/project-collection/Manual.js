import EntitiesList, {
  ProjectRow,
  CollectionProjectRow
} from "components/backend/list/EntitiesList";
import useActionSubmit from "hooks/useActionSubmit";

export default function Manual({ projectCollection, collectionProjects }) {
  const isManuallySorted = projectCollection.attributes.manuallySorted;

  const entities = isManuallySorted
    ? collectionProjects
    : collectionProjects.map(cp => cp.relationships.project);

  const linkState = {
    id: projectCollection.id,
    label: projectCollection.attributes.title
  };

  const { submit } = useActionSubmit("/actions/project-collections");

  const handleProjectOrderChange = async result => {
    if (!projectCollection) return;
    await submit("updateCollectionProject", {
      projectCollectionId: projectCollection.id,
      id: result.id,
      attributes: { position: result.position }
    });
  };

  const callbacks = isManuallySorted
    ? { onReorder: handleProjectOrderChange }
    : {};

  return (
    <EntitiesList
      entityComponent={isManuallySorted ? CollectionProjectRow : ProjectRow}
      entityComponentProps={{ linkState }}
      entities={entities}
      listStyle="rows"
      sortableStyle="tight"
      callbacks={callbacks}
    />
  );
}

Manual.displayName = "ProjectCollectionDetail.Manual";
