import PropTypes from "prop-types";
import FormContainer from "components/global/form/Container";
import Form from "components/global/form";
import { useTranslation } from "react-i18next";
import { useEntitlementSubjectTypeahead } from "hooks";

export default function AddEntitlementForm({ fetcher }) {
  const { t } = useTranslation();
  const {
    options,
    updateOptions,
    optionToLabel,
    optionToValue
  } = useEntitlementSubjectTypeahead();

  const formatData = data => {
    const { expiresOn, ...rest } = data.attributes;
    return {
      attributes: {
        expiration: expiresOn,
        ...rest
      }
    };
  };

  return (
    <FormContainer.Form
      fetcher={fetcher}
      className="form-secondary"
      formatData={formatData}
      notificationScope="drawer"
    >
      <Form.FieldGroup label={t("entitlements.pending.user_group_label")}>
        <Form.TextInput
          focusOnMount
          label={t("entitlements.pending.email")}
          instructions={t("entitlements.pending.email_instructions")}
          name="attributes[email]"
        />
        <Form.TextInput
          label={t("entitlements.pending.first_name")}
          name="attributes[firstName]"
        />
        <Form.TextInput
          label={t("entitlements.pending.last_name")}
          name="attributes[lastName]"
        />
      </Form.FieldGroup>
      <Form.FieldGroup
        label={t("entitlements.pending.entitlement_group_label")}
      >
        <Form.Picker
          name="attributes[subjectUrl]"
          label={t("entitlements.pending.target_label")}
          placeholder={t("entitlements.pending.target_placeholder")}
          options={options}
          updateOptions={updateOptions}
          optionToLabel={optionToLabel}
          optionToValue={optionToValue}
          listStyle="rows"
        />
        <Form.DatePicker
          label={t("entitlements.pending.expiration")}
          instructions={t("entitlements.pending.expiration_instructions")}
          name="attributes[expiresOn]"
        />
      </Form.FieldGroup>
      <Form.DrawerButtons
        showCancel
        cancelUrl="/backend/records/entitlements"
        submitLabel="entitlements.pending.save_label"
      />
    </FormContainer.Form>
  );
}

AddEntitlementForm.displayName = "Records.Entitlements.Add.Form";

AddEntitlementForm.propTypes = {
  fetcher: PropTypes.object.isRequired
};
