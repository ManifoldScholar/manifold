import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { usePaginationState } from "hooks";
import useResourceLoader, { resourcePath } from "hooks/useResourceLoader";
import Utility from "components/global/utility";
import AnnotationList from "components/global/Annotation/List/Default";
import * as Styled from "./styles";

const ANNOTATION_FILTERS = { orphaned: false };

function ResourceDetailAnnotations() {
  const { t } = useTranslation();

  const { resourceId } = useParams();

  const [annotationsPagination, setAnnotationsPage] = usePaginationState(1, 5);

  const { data: annotations, meta: annotationsMeta } = useResourceLoader(
    resourcePath(`/data/resources/${resourceId}/annotations`, {
      filters: ANNOTATION_FILTERS,
      pagination: annotationsPagination
    })
  );

  const remainingAnnotations =
    annotationsMeta?.pagination?.totalCount -
    5 * annotationsMeta?.pagination?.currentPage;
  const nextAnnotationsCount =
    remainingAnnotations > 5 ? 5 : remainingAnnotations;

  return annotations?.length ? (
    <>
      <AnnotationList annotations={annotations} compact />
      {!!annotationsMeta?.pagination?.nextPage && (
        <button
          className="comment-more"
          onClick={() =>
            setAnnotationsPage(annotationsMeta?.pagination?.nextPage)
          }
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
      {t("placeholders.resource_annotations")}
    </Styled.EmptyMessage>
  );
}

ResourceDetailAnnotations.displayName = "Resource.Detail.Annotations";

export default ResourceDetailAnnotations;
