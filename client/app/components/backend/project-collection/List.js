import PropTypes from "prop-types";
import { useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import ListItem from "./ListItem";
import EntitiesList from "components/backend/list/EntitiesList";
import withScreenReaderStatus from "components/hoc/withScreenReaderStatus";
import useActionSubmit from "hooks/useActionSubmit";

function ProjectCollectionList(props) {
  const { projectCollections, setScreenReaderStatus } = props ?? {};

  const { id } = useParams();
  const { t } = useTranslation();

  const navigate = useNavigate();

  const onCollectionSelect = collection => {
    navigate(`/backend/projects/project-collections/${collection.id}`);
  };

  const { submit } = useActionSubmit("/actions/project-collections");

  const onCollectionOrderChange = async result => {
    const { id: collectionId, title, position, announce, callback } = result;
    const changes = { attributes: { position } };
    const announcement = t("actions.dnd.moved_to_position", {
      title,
      position
    });

    await submit("update", { id: collectionId, ...changes });

    if (announce) {
      setScreenReaderStatus(announcement);
    }

    if (callback && typeof callback === "function") {
      callback();
    }
  };

  const onToggleVisibility = (pc, visible) => {
    const changes = { attributes: { visible } };
    submit("update", { id: pc.id, ...changes });
  };

  return (
    <EntitiesList
      entities={projectCollections}
      entityComponent={ListItem}
      entityComponentProps={{
        active: id,
        clickHandler: onCollectionSelect,
        visibilityToggleHandler: onToggleVisibility,
        onReorder: onCollectionOrderChange,
        itemCount: projectCollections.length
      }}
      useDragHandle
      listStyle="bare"
      callbacks={{
        onReorder: onCollectionOrderChange
      }}
    />
  );
}

export default withScreenReaderStatus(ProjectCollectionList, false);

ProjectCollectionList.displayName = "ProjectCollection.List";

ProjectCollectionList.propTypes = {
  projectCollections: PropTypes.array
};
