import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import H5pFrame from "components/global/H5pFrame";
import * as Styled from "./styles";

function ResourceMediaInteractive({ resource, fixedAspectRatio }) {
  const { t } = useTranslation();
  const {
    externalUrl,
    subKind,
    h5pEmbedUrl,
    titlePlaintext,
    minimumHeight,
    minimumWidth,
    iframeAllows
  } = resource.attributes;

  const isH5p = subKind === "h5p";

  if (isH5p && !h5pEmbedUrl) return <p>{t("messages.h5p_unavailable")}</p>;

  // As tall as the activity, unless the page has a fixed space for it
  if (isH5p && !fixedAspectRatio)
    return (
      <H5pFrame
        src={h5pEmbedUrl}
        title={titlePlaintext}
        allow={iframeAllows?.join("; ")}
        loading="lazy"
      />
    );

  const finalMinHeight = /^\d+$/.test(minimumHeight)
    ? `${minimumHeight}px`
    : minimumHeight;

  const finalMinWidth = /^\d+$/.test(minimumWidth)
    ? `${minimumWidth}px`
    : minimumWidth;

  return (
    <Styled.Interactive
      src={isH5p ? h5pEmbedUrl : externalUrl}
      title={titlePlaintext}
      allow={iframeAllows?.join(" ")}
      $fixedAspectRatio={fixedAspectRatio}
      $minWidth={finalMinWidth}
      $minHeight={finalMinHeight}
      loading="lazy"
    />
  );
}

ResourceMediaInteractive.displayName = "Resource.Media.Interactive";

ResourceMediaInteractive.propTypes = {
  resource: PropTypes.object.isRequired,
  fixedAspectRatio: PropTypes.bool
};

export default ResourceMediaInteractive;
