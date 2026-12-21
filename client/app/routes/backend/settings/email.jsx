import { useCallback } from "react";
import { useOutletContext, useFetcher } from "react-router";
import { useTranslation } from "react-i18next";
import { settingsAPI, testMailsAPI } from "api";
import { useNotifications } from "hooks";
import Layout from "components/backend/layout";
import Form from "components/global/form";
import FormContainer from "components/global/form/Container";
import PageHeader from "components/backend/layout/PageHeader";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const action = intentAction({
  save: {
    mutation: ({ data }) => settingsAPI.update(null, data)
  },
  sendTestEmail: () => testMailsAPI.create()
});

export default function SettingsEmailRoute() {
  const { t } = useTranslation();
  const settings = useOutletContext();
  const fetcher = useFetcher();

  const { submit } = useActionSubmit();

  const { addNotification } = useNotifications();

  const handleSendTestEmail = useCallback(
    async event => {
      event.preventDefault();
      try {
        await submit("sendTestEmail");
        addNotification({
          level: 0,
          id: `TEST_EMAIL_SENT`,
          heading: t("notifications.email_success"),
          body: t("notifications.email_success_body"),
          expiration: 5000
        });
      } catch {
        addNotification({
          level: 0,
          id: `TEST_EMAIL_NOT_SENT`,
          heading: t("notifications.email_failure"),
          body: t("notifications.email_failure_body"),
          expiration: 5000
        });
      }
    },
    [submit, addNotification, t]
  );

  return (
    <section>
      <PageHeader title={t("settings.email.header")} type="settings" />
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
          <Form.FieldGroup label={t("settings.email.message_header")}>
            <Form.TextInput
              focusOnMount
              label={t("settings.email.from_label")}
              name="attributes[email][fromAddress]"
              placeholder={t("settings.email.from_placeholder")}
              instructions={t("settings.email.from_instructions")}
            />
            <Form.TextInput
              label={t("settings.email.name_label")}
              name="attributes[email][fromName]"
              placeholder={t("settings.email.name_placeholder")}
              instructions={t("settings.email.name_instructions")}
            />
            <Form.TextInput
              label={t("settings.email.reply_label")}
              name="attributes[email][replyToAddress]"
              placeholder={t("settings.email.from_placeholder")}
              instructions={t("settings.email.reply_instructions")}
            />
            <Form.TextInput
              label={t("settings.email.reply_name_label")}
              name="attributes[email][replyToName]"
              instructions={t("settings.email.reply_name_instructions")}
            />
            <Form.TextArea
              label={t("settings.email.closing_label")}
              name="attributes[email][closing]"
              placeholder={t("settings.email.closing_placeholder")}
              instructions={t("settings.email.closing_instructions")}
            />
          </Form.FieldGroup>
          <Form.FieldGroup
            label={t("settings.email.config_header", {
              method: "SMTP"
            })}
          >
            <Form.TextInput
              label={t("settings.email.smtp_address_label")}
              name="attributes[email][smtpSettingsAddress]"
              instructions={t("settings.email.smtp_address_instructions")}
            />
            <Form.TextInput
              label={t("settings.email.smtp_port_label")}
              name="attributes[email][smtpSettingsPort]"
              instructions={t("settings.email.smtp_port_instructions")}
            />
            <Form.TextInput
              label={t("settings.email.smtp_user_label")}
              name="attributes[email][smtpSettingsUserName]"
              instructions={t("settings.email.smtp_user_instructions")}
            />
            <Form.TextInput
              password
              label={t("settings.email.smtp_password_label")}
              name="attributes[secrets][smtpSettingsPassword]"
              instructions={t("settings.email.smtp_password_instructions")}
            />
          </Form.FieldGroup>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              rowGap: "20px"
            }}
          >
            <Form.Save text={t("settings.save")} />
            <button
              className="button-secondary button-secondary--dull button-secondary--outlined"
              onClick={handleSendTestEmail}
            >
              {t("settings.email.send_test")}
            </button>
          </div>
        </FormContainer.Form>
      </Layout.BackendPanel>
    </section>
  );
}
