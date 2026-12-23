import PropTypes from "prop-types";
import H5pFrame from "components/global/H5pFrame";
import { useAuthentication, useSettings } from "hooks";
import useResourceLoader from "hooks/useResourceLoader";
import { getServiceActivityId } from "./h5pUrl";

/** An activity from Manifold's own H5P service. */
function ServiceActivity({ id, src, ...props }) {
  const { currentUser } = useAuthentication();

  // The address in the text only works if the public may see the activity.
  // Someone who's signed in may see it anyway, but then needs an address with a
  // token, so ask for that before loading anything.
  const { data, loaded } = useResourceLoader(
    `/data/resources/${id}/h5p-embed`,
    { enabled: !!currentUser }
  );
  const personal = data?.attributes?.h5pEmbedUrl;
  const waiting = !!currentUser && !loaded && !personal;

  return <H5pFrame {...props} src={waiting ? undefined : (personal ?? src)} />;
}

ServiceActivity.propTypes = {
  id: PropTypes.string.isRequired,
  src: PropTypes.string.isRequired
};

export default function H5p({
  src,
  title = "Manifold H5P Interactive Element",
  allow,
  ref
}) {
  const h5pUrl = useSettings()?.attributes?.calculated?.h5pUrl;
  const id = getServiceActivityId(src, h5pUrl);

  if (id)
    return (
      <ServiceActivity
        id={id}
        src={src}
        title={title}
        allow={allow ?? "fullscreen"}
        ref={ref}
      />
    );

  // Other sites might never report a height, so leave plenty of room
  return (
    <H5pFrame src={src} title={title} allow={allow} height={3000} ref={ref} />
  );
}

H5p.displayName = "Reader.Section.Iframe.H5p";

H5p.propTypes = {
  title: PropTypes.string,
  src: PropTypes.string,
  allow: PropTypes.string,
  ref: PropTypes.func
};
