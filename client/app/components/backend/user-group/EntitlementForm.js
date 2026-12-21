import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Form from "components/global/form";
import FormContainer from "components/global/form/Container";
import { useEntitlementSubjectTypeahead } from "hooks";

// Only the dirty attributes are sent. The picker is not rendered in edit mode,
// so targetUrl is never included in an update and the entitled subject cannot
// change. A cleared date is sent as null, which removes the expiration.
const formatData = dirty => dirty;

export default function UserGroupEntitlementForm({
  userGroup,
  entitlement,
  fetcher
}) {
  const { t } = useTranslation();
  const {
    options,
    updateOptions,
    optionToLabel,
    optionToValue
  } = useEntitlementSubjectTypeahead();

  const isEdit = !!entitlement;

  return (
    <FormContainer.Form
      fetcher={fetcher}
      model={entitlement}
      formatData={formatData}
      className="form-secondary"
      notificationScope="drawer"
    >
      {!isEdit && (
        <Form.Picker
          name="attributes[targetUrl]"
          label={t("entitlements.pending.target_label")}
          placeholder={t("entitlements.pending.target_placeholder")}
          options={options}
          updateOptions={updateOptions}
          optionToLabel={optionToLabel}
          optionToValue={optionToValue}
          listStyle="rows"
        />
      )}
      <Form.DatePicker
        label={t("entitlements.pending.expiration")}
        instructions={t("entitlements.pending.expiration_instructions")}
        name="attributes[expiration]"
      />
      <Form.DrawerButtons
        showCancel
        cancelUrl={`/backend/records/user-groups/${userGroup.id}/entitlements`}
        submitLabel={isEdit ? "actions.save" : "entitlements.new.submit_label"}
      />
    </FormContainer.Form>
  );
}

UserGroupEntitlementForm.displayName = "UserGroup.EntitlementForm";

UserGroupEntitlementForm.propTypes = {
  userGroup: PropTypes.object.isRequired,
  entitlement: PropTypes.object,
  fetcher: PropTypes.object.isRequired
};
