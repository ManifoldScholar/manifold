import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Form from "global/components/form";

export default function ResourceFormKindVariantsImage(props) {
  const { t } = useTranslation();

  return (
    <>
      <Form.Upload
        layout="square"
        label={t("resources.variants.high_resolution_image")}
        accepts="images"
        readFrom="attributes[highResUrl]"
        name="attributes[highRes]"
        remove="attributes[removeHighRes]"
        {...props}
      />
    </>
  );
}

ResourceFormKindVariantsImage.displayName = "Resource.Form.Kind.Variants.Image";

ResourceFormKindVariantsImage.propTypes = {
  kind: PropTypes.string
};
