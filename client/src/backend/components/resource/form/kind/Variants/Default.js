import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Form from "global/components/form";

export default function ResourceFormKindVariantsDefault(props) {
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
    </>
  );
}

ResourceFormKindVariantsDefault.displayName =
  "Resource.Form.Kind.Variants.Default";

ResourceFormKindVariantsDefault.propTypes = {
  kind: PropTypes.string
};
