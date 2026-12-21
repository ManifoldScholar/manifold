import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Form from "global/components/form";

export default function ResourceFormKindVariantsVideo(props) {
  const { t } = useTranslation();

  return (
    <>
      <Form.Upload
        layout="square"
        label={t("resources.variants.variant", { number: 1 })}
        accepts={props.kind}
        readFrom="attributes[variantFormatOneFileName]"
        name="attributes[variantFormatOne]"
        remove="attributes[removeVariantFormatOne]"
        {...props}
      />
      <Form.Upload
        layout="square"
        label={t("resources.variants.variant", { number: 2 })}
        accepts={props.kind}
        readFrom="attributes[variantFormatTwoFileName]"
        name="attributes[variantFormatTwo]"
        remove="attributes[removeVariantFormatTwo]"
        {...props}
      />
      {!props.externalVideo && (
        <Form.Upload
          layout="landscape"
          label={t("resources.variants.poster_image")}
          accepts="images"
          readFrom="attributes[variantPosterStyles][small]"
          name="attributes[variantPoster]"
          remove="attributes[removeVariantPoster]"
          {...props}
        />
      )}
    </>
  );
}

ResourceFormKindVariantsVideo.displayName = "Resource.Form.Kind.Variants.Video";

ResourceFormKindVariantsVideo.propTypes = {
  kind: PropTypes.string,
  externalVideo: PropTypes.bool.isRequired
};
