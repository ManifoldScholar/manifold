import PropTypes from "prop-types";
import { useSettings } from "hooks";
import validatedNode from "../../higher-order/ValidatedNode";
import H5p from "./H5p";
import { getServiceActivityId } from "./h5pUrl";

function IframeNode({ attributes }) {
  const h5pUrl = useSettings()?.attributes?.calculated?.h5pUrl;

  const isH5p =
    attributes["data-manifold-iframe"]?.toLowerCase() === "h5p" ||
    !!getServiceActivityId(attributes.src, h5pUrl);

  if (isH5p) {
    const { src, title, allow, ref } = attributes;
    return <H5p src={src} title={title} allow={allow} ref={ref} />;
  }

  // Width and height set the wrapper's aspect ratio instead of the frame's
  // size. Other inline styles pass through to the frame.
  const { width, height, style, ...frameAttributes } = attributes;
  const { width: styleWidth, height: styleHeight, ...frameStyle } = style ?? {};

  // When either dimension is missing or invalid, no inline style is set and the
  // stylesheet's default ratio for .responsive-iframe applies.
  const ratioWidth = parseInt(styleWidth || width, 10);
  const ratioHeight = parseInt(styleHeight || height, 10);
  const wrapperStyle =
    ratioWidth > 0 && ratioHeight > 0
      ? { aspectRatio: `${ratioWidth} / ${ratioHeight}` }
      : {};

  /* eslint-disable jsx-a11y/iframe-has-title -- titles come from the ingested text */
  /* We rely on the content to provide the accessibility here */
  return (
    <span style={wrapperStyle} className="responsive-iframe">
      <iframe {...frameAttributes} style={frameStyle} />
    </span>
  );
  /* eslint-enable jsx-a11y/iframe-has-title */
}

IframeNode.displayName = "Reader.Section.Iframe";

IframeNode.propTypes = {
  attributes: PropTypes.object.isRequired
};

export default validatedNode(IframeNode);
