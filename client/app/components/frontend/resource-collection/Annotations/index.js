import { useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import useResourceLoader, { resourcePath } from "hooks/useResourceLoader";
import Utility from "components/global/utility";
import AnnotationList from "components/global/Annotation/List/Default";
import * as Styled from "./styles";

const PER_PAGE = 5;

export default function ResourceCollectionAnnotations({
  collection,
  initialAnnotations,
  initialAnnotationsMeta
}) {
  const { t } = useTranslation();
  // "See more" grows the one page loaded, so what's shown stays a single
  // request that React Router can reload after an annotation is deleted.
  const [pages, setPages] = useState(1);
  const fetchNeeded = pages > 1 || !initialAnnotations;

  const { data, meta } = useResourceLoader(
    resourcePath(`/data/resource-collections/${collection.id}/annotations`, {
      pagination: { number: 1, size: PER_PAGE * pages }
    }),
    { enabled: fetchNeeded }
  );

  const annotations = (fetchNeeded ? data : initialAnnotations) ?? [];
  const annotationsMeta = fetchNeeded ? meta : initialAnnotationsMeta;

  const remainingAnnotations =
    (annotationsMeta?.pagination?.totalCount ?? 0) - annotations.length;
  const nextAnnotationsCount =
    remainingAnnotations > PER_PAGE ? PER_PAGE : remainingAnnotations;

  return (
    <Styled.Annotations>
      <Styled.AnnotationsHeader>
        {t("glossary.annotation_title_case_other")}
      </Styled.AnnotationsHeader>
      {annotations.length ? (
        <>
          <AnnotationList annotations={annotations} compact />
          {remainingAnnotations > 0 && (
            <button
              className="comment-more"
              onClick={() => setPages(pages + 1)}
            >
              {t("actions.see_next_annotation", {
                count: nextAnnotationsCount
              })}
              <Utility.IconComposer
                icon="disclosureDown16"
                size={16}
                className="comment-more__icon"
              />
            </button>
          )}
        </>
      ) : (
        <Styled.EmptyMessage>
          {t("placeholders.resource_collection_annotations")}
        </Styled.EmptyMessage>
      )}
    </Styled.Annotations>
  );
}

ResourceCollectionAnnotations.displayName = "ResourceCollection.Annotations";

ResourceCollectionAnnotations.propTypes = {
  collection: PropTypes.object.isRequired,
  initialAnnotations: PropTypes.array,
  initialAnnotationsMeta: PropTypes.object
};
