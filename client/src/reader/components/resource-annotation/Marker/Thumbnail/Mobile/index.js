import { useTranslation } from "react-i18next";
import { useFromStore } from "hooks";
import * as Styled from "./styles";

export default function ThumbnailMobile({
  id,
  active,
  handleClick,
  hoverOverride
}) {
  const { t } = useTranslation();
  const annotation = useFromStore({
    path: `entityStore.entities.annotations["${id}"]`
  });

  const { resourceId, resourceCollectionId } = annotation?.attributes;

  const resource = useFromStore({
    path: `entityStore.entities.resources["${resourceId}"]`
  });
  const collection = useFromStore({
    path: `entityStore.entities.resourceCollections["${resourceCollectionId}"]`
  });

  const entity = resource ?? collection;

  if (!entity) return null;

  const {
    kind,
    title,
    titleFormatted,
    variantThumbnailStyles,
    thumbnailStyles,
    attachmentStyles,
    attachmentAltText,
    variantThumbnailAltText
  } = entity.attributes;

  /* eslint-disable no-nested-ternary */
  const imgProps =
    kind === "image"
      ? { src: attachmentStyles?.smallLandscape, alt: attachmentAltText || "" }
      : variantThumbnailStyles?.smallLandscape
      ? {
          src: variantThumbnailStyles.smallLandscape,
          alt: variantThumbnailAltText || ""
        }
      : {
          src:
            thumbnailStyles?.smallLandscape ?? attachmentStyles?.smallLandscape,
          alt: ""
        };

  return active ? (
    <Styled.Wrapper
      data-annotation-resource-mobile
      data-hover-override={hoverOverride}
    >
      <Styled.Content>
        <Styled.ImageWrapper>
          {imgProps.src ? (
            <Styled.Image {...imgProps} />
          ) : (
            <Styled.Icon icon="resourceLink64" size={28} />
          )}
        </Styled.ImageWrapper>
        {/* Only resource titles support markdown formatting. */}
        {resource ? (
          <Styled.Title
            dangerouslySetInnerHTML={{ __html: titleFormatted ?? title }}
          />
        ) : (
          <Styled.Title>{title}</Styled.Title>
        )}
        <Styled.ViewButton
          label={t("actions.view")}
          size="sm"
          shape="lozenge"
          background="neutral"
          preIcon="eyeOpen32"
          lowercase
          tabIndex={-1}
          aria-hidden
          onClick={handleClick}
        />
      </Styled.Content>
    </Styled.Wrapper>
  ) : null;
}
