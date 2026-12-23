import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Form from "components/global/form";
import Editor from "./Editor";
import Share from "./Share";

/** The part of an interactive resource's form that's only for H5P activities. */
export default function H5pFields({ resource }) {
  const { t } = useTranslation();
  const { kind, subKind, h5pEmbedUrl, titlePlaintext } =
    resource?.attributes ?? {};

  // An activity is stored under its resource's id, so the resource comes first
  const isSaved = !!resource?.id && kind === "interactive" && subKind === "h5p";

  if (!isSaved)
    return <Form.Instructions instructions={t("resources.h5p.save_first")} />;

  return (
    <>
      <Editor key={resource.id} resourceId={resource.id} />
      {h5pEmbedUrl && <Share embedUrl={h5pEmbedUrl} title={titlePlaintext} />}
    </>
  );
}

H5pFields.displayName = "Resource.Form.Kind.H5p";

H5pFields.propTypes = {
  resource: PropTypes.object
};
