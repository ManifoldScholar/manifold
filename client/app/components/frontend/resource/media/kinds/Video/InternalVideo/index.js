import { lazy, Suspense } from "react";
import PropTypes from "prop-types";

const LoadablePlayer = lazy(() => import("../../shared/DefaultPlayer"));

function ResourceMediaVideoInternal({ resource, active = true }) {
  const {
    variantPosterStyles,
    variantThumbnailStyles,
    attachmentStyles,
    title,
    titlePlaintext,
    allowDownload
  } = resource.attributes;

  const src = attachmentStyles.original;

  if (!src || !active) return null;

  const poster =
    variantPosterStyles.mediumLandscape ??
    variantThumbnailStyles.mediumLandscape;

  const tracks =
    resource.relationships?.textTracks
      ?.map(track => {
        if (!track?.attributes) return null;

        const {
          id,
          attributes: { kind, srclang: lang, cuesUrl, label }
        } = track;

        return {
          id,
          src: cuesUrl,
          kind,
          label,
          lang,
          default: kind === "chapters"
        };
      })
      .filter(Boolean) ?? [];

  const download = allowDownload ? attachmentStyles.original : false;

  return (
    <Suspense fallback={null}>
      <LoadablePlayer
        title={titlePlaintext ?? title}
        src={src}
        poster={poster}
        tracks={tracks}
        download={download}
        viewType="video"
      />
    </Suspense>
  );
}

ResourceMediaVideoInternal.displayName = "Resource.Media.Video.Internal";

ResourceMediaVideoInternal.propTypes = {
  resource: PropTypes.object.isRequired
};

export default ResourceMediaVideoInternal;
