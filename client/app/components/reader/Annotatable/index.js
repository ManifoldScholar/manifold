import { useLocation, useNavigate } from "react-router";
import { useReadingGroups } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";
import useDialog from "@castiron/hooks/useDialog";
import AnnotatableBase from "./Annotatable";

export default function AnnotatableWrapper({ text, section, ...rest }) {
  // Each resolves once the page has reloaded, so the new or removed
  // annotation is already in the section's data.
  const { submit } = useActionSubmit("/actions/annotations");
  const createAnnotationApi = (sectionId, attributes, notation) =>
    submit("create", { sectionId, attributes, notation }).then(
      ({ result }) => result
    );
  const destroyAnnotationApi = id => submit("destroy", { id });

  const location = useLocation();
  const navigate = useNavigate();
  const { currentAnnotatingReadingGroup } = useReadingGroups();

  const resourceDisplayFormatDialog = useDialog({
    modal: true,
    scrollLockClassName: "no-scroll"
  });

  return (
    <AnnotatableBase
      {...rest}
      text={text}
      section={section}
      projectId={text.relationships.project.id}
      textId={text.id}
      sectionId={section.id}
      location={location}
      navigate={navigate}
      currentAnnotatingReadingGroup={currentAnnotatingReadingGroup}
      resourceDisplayFormatDialog={resourceDisplayFormatDialog}
      createAnnotationApi={createAnnotationApi}
      destroyAnnotationApi={destroyAnnotationApi}
    />
  );
}
