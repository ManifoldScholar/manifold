import { capitalize } from "lodash-es";
import { useTranslation } from "react-i18next";
import FormattedDate from "components/global/FormattedDate";
import Badge from "components/frontend/resource/Badge";
import * as Styled from "./styles";

export default function ResourceListItem({
  resource,
  resourceCollection,
  project,
  active,
  setActive,
  renderAsLink = false,
  headingLevel = 3
}) {
  const {
    title,
    titleFormatted,
    variantThumbnailStyles,
    attachmentStyles,
    kind,
    createdAt,
    attachmentAltText,
    variantThumbnailAltText
  } = resource?.attributes ?? {};

  const { t } = useTranslation();

  const handleClick = e => {
    e.preventDefault();
    e.stopPropagation();
    setActive(resource);
  };

  /* eslint-disable no-nested-ternary */
  const imgProps =
    kind === "image"
      ? { src: attachmentStyles?.mediumLandscape, alt: attachmentAltText || "" }
      : variantThumbnailStyles?.mediumLandscape
      ? {
          src: variantThumbnailStyles.mediumLandscape,
          alt: variantThumbnailAltText || ""
        }
      : {
          src: attachmentStyles?.mediumLandscape,
          alt: ""
        };

  return resource ? (
    <li>
      <Styled.Wrapper $active={active}>
        <Styled.TextColumn>
          {renderAsLink ? (
            <Styled.Link
              to={
                resourceCollection
                  ? `/projects/${resource.attributes.projectSlug}/resource-collection/${resourceCollection.attributes.slug}/resource/${resource.attributes.slug}`
                  : `/projects/${project.attributes.slug}/resource/${resource.attributes.slug}`
              }
            >
              <Styled.Title
                as={`h${headingLevel}`}
                dangerouslySetInnerHTML={{ __html: titleFormatted ?? title }}
              />
            </Styled.Link>
          ) : (
            <Styled.Button onClick={handleClick}>
              <Styled.Title
                as={`h${headingLevel}`}
                dangerouslySetInnerHTML={{ __html: titleFormatted ?? title }}
              />
            </Styled.Button>
          )}
          <Styled.Metadata>
            <Badge kind={resource.attributes.kind} showKindOnly />
            <Styled.Date>
              <span>{t("dates.created_title_case")}</span>
              <FormattedDate date={createdAt} />
            </Styled.Date>
          </Styled.Metadata>
        </Styled.TextColumn>
        <Styled.ImageWrapper>
          {imgProps.src ? (
            <Styled.Thumb
              {...imgProps}
              loading="lazy"
              width={100}
              height={64}
            />
          ) : (
            <Styled.Icon icon={`resource${capitalize(kind)}64`} size={32} />
          )}
        </Styled.ImageWrapper>
      </Styled.Wrapper>
    </li>
  ) : null;
}
