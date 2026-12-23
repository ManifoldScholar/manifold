import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Form from "components/global/form";
import { useSettings } from "hooks";
import H5p from "./H5p";

export default function ResourceFormKindInteractive({
  sourceModel,
  getModelValue,
  ...props
}) {
  const { t } = useTranslation();
  const h5pAvailable = !!useSettings()?.attributes?.calculated?.h5pUrl;
  const isH5p = getModelValue("attributes[subKind]") === "h5p";
  const fieldProps = { ...props, getModelValue };

  return (
    <>
      {(h5pAvailable || isH5p) && (
        <Form.Radios
          name="attributes[subKind]"
          label={t("resources.h5p.source_label")}
          defaultValue=""
          options={[
            { value: "", label: t("resources.h5p.source_iframe") },
            { value: "h5p", label: t("resources.h5p.source_h5p") }
          ]}
          inline
          wide
        />
      )}
      {isH5p ? (
        <H5p resource={sourceModel} />
      ) : (
        <>
          <Form.TextInput
            label={t("resources.new.iframe_url")}
            name="attributes[externalUrl]"
            placeholder={t("resources.new.iframe_url_placeholder")}
            {...fieldProps}
          />
          <Form.TextInput
            label={t("resources.new.min_width")}
            placeholder={t("resources.new.min_width_placeholder")}
            name="attributes[minimumWidth]"
            instructions={t("resources.new.width_height_instructions")}
            {...fieldProps}
          />
          <Form.TextInput
            label={t("resources.new.min_height")}
            placeholder={t("resources.new.min_height_placeholder")}
            name="attributes[minimumHeight]"
            instructions={t("resources.new.width_height_instructions")}
            {...fieldProps}
          />
        </>
      )}
      <Form.SwitchArray
        name="attributes[iframeAllows]"
        options={[
          {
            label: t("resources.new.iframe_allow_fullscreen"),
            value: "fullscreen"
          },
          { label: t("resources.new.iframe_allow_camera"), value: "camera" }
        ]}
      />
    </>
  );
}

ResourceFormKindInteractive.displayName = "Resource.Form.Kind.Interactive";

ResourceFormKindInteractive.propTypes = {
  sourceModel: PropTypes.object,
  getModelValue: PropTypes.func.isRequired
};
