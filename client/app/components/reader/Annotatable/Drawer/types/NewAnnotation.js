import PropTypes from "prop-types";
import AnnotationEditor from "components/global/Annotation/Editor/index";
import AnnotationSelectionWrapper from "components/global/Annotation/Annotation/TextContent/index";
import UnverifiedWarning from "components/global/Annotation/UnverifiedWarning";

export default function NewAnnotation({ pendingAnnotation, actions }) {
  const saveAnnotation = annotation => {
    const attributes = {
      ...pendingAnnotation,
      format: "annotation",
      ...annotation.attributes
    };
    const toCreate = { ...pendingAnnotation, attributes };
    return actions.createAnnotation(toCreate);
  };

  return (
    <div className="annotation-selection">
      <UnverifiedWarning />
      <AnnotationSelectionWrapper
        selection={pendingAnnotation.subject}
        annotation={{ attributes: pendingAnnotation }}
      />
      <AnnotationEditor
        cancel={actions.closeDrawer}
        annotation={{ attributes: {} }}
        saveAnnotation={saveAnnotation}
      />
    </div>
  );
}

NewAnnotation.propTypes = {
  pendingAnnotation: PropTypes.object.isRequired,
  actions: PropTypes.object.isRequired
};
