import { useMemo } from "react";
import PropTypes from "prop-types";
import BodyNodes from "./body-nodes";
import ResourceMarkerContextProvider from "components/reader/resource-annotation/Marker/context";

export default function Body(props) {
  const {
    section,
    annotations,
    pendingAnnotation,
    location,
    destroyAnnotation,
    bodyEl
  } = props;
  const deps = [
    section.attributes.bodyJSON,
    annotations,
    pendingAnnotation,
    location.key
  ];

  /* eslint-disable react-hooks/exhaustive-deps -- rebuild only when these values change */
  const iterator = useMemo(
    () => new BodyNodes.Helpers.NodeTreeIterator(props),
    [...deps]
  );
  const elements = useMemo(
    () => iterator.visit(section.attributes.bodyJSON),
    [iterator, section.attributes.bodyJSON]
  );

  return (
    <ResourceMarkerContextProvider
      annotations={annotations}
      destroyAnnotation={destroyAnnotation}
      containerEl={bodyEl}
    >
      {elements}
    </ResourceMarkerContextProvider>
  );
}

Body.propTypes = {
  section: PropTypes.object,
  annotations: PropTypes.array,
  pendingAnnotation: PropTypes.object,
  location: PropTypes.object,
  bodyEl: PropTypes.object
};

Body.displayName = "Reader.Section.Body";
