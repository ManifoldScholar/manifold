import { useOutletContext, useFetcher } from "react-router";
import { useTranslation } from "react-i18next";
import { settingsAPI, ltiRegistrationsAPI, queryApi } from "api";
import intentAction from "lib/react-router/helpers/intentAction";
import handleLoaderError from "lib/react-router/helpers/handleLoaderError";
import Layout from "components/backend/layout";
import Form from "components/global/form";
import FormContainer from "components/global/form/Container";
import LtiRegistrations from "components/backend/settings/lti/Registrations";
import PageHeader from "components/backend/layout/PageHeader";

export const loader = async ({ context }) => {
  try {
    const result = await queryApi(ltiRegistrationsAPI.index(), context);
    return { registrations: result?.data ?? [] };
  } catch (error) {
    handleLoaderError(error);
  }
};

// LtiRegistrations submits the registration intents
export const action = intentAction({
  save: ({ data }) => settingsAPI.update(null, data),
  approveRegistration: ({ data }) => ltiRegistrationsAPI.approve(data.id),
  denyRegistration: ({ data }) => ltiRegistrationsAPI.deny(data.id),
  blockRegistration: ({ data }) => ltiRegistrationsAPI.block(data.id),
  destroyRegistration: ({ data }) => ltiRegistrationsAPI.destroy(data.id)
});

export default function SettingsIntegrationsRoute({ loaderData }) {
  const { t } = useTranslation();
  const settings = useOutletContext();
  const fetcher = useFetcher();

  return (
    <div>
      <PageHeader title={t("settings.integrations.header")} type="settings" />
      <Layout.BackendPanel>
        <FormContainer.Form
          model={settings}
          className="form-secondary"
          fetcher={fetcher}
          notifyOnSuccess={{
            heading: t("notifications.settings_save_success_heading"),
            body: t("notifications.settings_save_success_body")
          }}
        >
          <Form.FieldGroup label={t("settings.integrations.google_header")}>
            <Form.Upload
              layout="square"
              accepts="json"
              label={t("settings.integrations.google_config_label")}
              name="attributes[googleService]"
              wide
            />
            <Form.TextArea
              label={t("settings.integrations.google_key_label")}
              wide
              name="attributes[secrets][googlePrivateKey]"
            />
            <Form.TextInput
              label={t("settings.integrations.google_project_label")}
              name="attributes[integrations][googleProjectId]"
            />
            <Form.TextInput
              label={t("settings.integrations.google_key_id_label")}
              name="attributes[integrations][googlePrivateKeyId]"
            />
            <Form.TextInput
              label={t("settings.integrations.google_client_email_label")}
              name="attributes[integrations][googleClientEmail]"
            />
            <Form.TextInput
              label={t("settings.integrations.google_client_id_label")}
              name="attributes[integrations][googleClientId]"
            />
          </Form.FieldGroup>
          <Form.FieldGroup
            label={t("settings.integrations.google_analytics_header")}
          >
            <Form.TextInput
              label={t("settings.integrations.google_tracking_id_label")}
              name="attributes[integrations][gaFourTrackingId]"
              placeholder="G-0000000000"
            />
          </Form.FieldGroup>
          <Form.FieldGroup label={t("settings.oai.header")}>
            <Form.TextInput
              label={t("settings.oai.repository_name_label")}
              name="attributes[oai][repositoryName]"
              placeholder="Manifold"
            />
            <Form.TextInput
              label={t("settings.oai.admin_email_label")}
              name="attributes[oai][adminEmail]"
              placeholder="admin@manifold.app"
            />
            <Form.Switch
              wide
              label={t("settings.oai.directory_enabled_label")}
              name="attributes[oai][directoryEnabled]"
              instructions={t("settings.oai.directory_enabled_instructions")}
            />
          </Form.FieldGroup>
          <Form.FieldGroup
            label={t("settings.lti.header")}
            instructions={t("settings.lti.instructions")}
          >
            <Form.Switch
              label={t("settings.lti.enabled")}
              name="attributes[lti][enabled]"
              instructions={t("settings.lti.enabled_instructions")}
            />
            <Form.Switch
              label={t("settings.lti.autoregistration")}
              name="attributes[lti][autoregistration]"
              instructions={t("settings.lti.autoregistration_instructions")}
            />
          </Form.FieldGroup>
          <LtiRegistrations registrations={loaderData.registrations} />
          <Form.Save text={t("settings.save")} />
        </FormContainer.Form>
      </Layout.BackendPanel>
    </div>
  );
}
