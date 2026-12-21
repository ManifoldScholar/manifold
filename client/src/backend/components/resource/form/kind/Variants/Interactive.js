import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Form from "global/components/form";

export default function ResourceFormKindVariantsInteractive(props) {
  const { t } = useTranslation();

  return (
    <>
      <Form.Upload
        layout="landscape"
        label={t("resources.variants.poster_image")}
        accepts="images"
        readFrom="attributes[variantPosterStyles][small]"
        name="attributes[variantPoster]"
        remove="attributes[removeVariantPoster]"
        {...props}
      />
    </>
  );
}

ResourceFormKindVariantsInteractive.displayName =
  "Resource.Form.Kind.Variants.Interactive";

ResourceFormKindVariantsInteractive.propTypes = {
  kind: PropTypes.string
};
