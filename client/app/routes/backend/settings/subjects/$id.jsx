import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";
import { subjectsAPI } from "api";
import loadEntity from "lib/react-router/loaders/loadEntity";
import Form from "components/global/form";
import FormContainer from "components/global/form/Container";
import Layout from "components/backend/layout";
import useConfirmation from "hooks/useConfirmation";
import Dialog from "components/global/dialog";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const handle = { drawer: true };

export const loader = async ({ params, context, url }) => {
  return loadEntity({
    context,
    fetchFn: () => subjectsAPI.show(params.id),
    url
  });
};

export const action = intentAction({
  save: {
    mutation: ({ data, params }) => subjectsAPI.update(params.id, data)
  },
  destroy: {
    mutation: ({ params }) => subjectsAPI.destroy(params.id),
    redirectTo: () => "/backend/settings/subjects"
  }
});

export default function SettingsSubjectsEdit({ loaderData: subject }) {
  const { t } = useTranslation();
  const fetcher = useFetcher();
  const { confirm, confirmation } = useConfirmation();

  const { submit } = useActionSubmit();

  const handleSubjectDestroy = () => {
    confirm({
      heading: t("modals.delete_subject"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        try {
          await submit("destroy");
        } catch {
          closeDialog();
        }
      }
    });
  };

  return (
    <div>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <Layout.DrawerHeader
        title={subject.attributes.name}
        buttons={[
          {
            onClick: handleSubjectDestroy,
            icon: "delete32",
            label: t("actions.delete"),
            className: "utility-button__icon--notice"
          }
        ]}
      />
      <section>
        <FormContainer.Form
          model={subject}
          className="form-secondary"
          fetcher={fetcher}
          notifyOnSuccess
        >
          <Form.TextInput
            label={t("settings.subjects.name_label")}
            name="attributes[name]"
            placeholder={t("settings.subjects.name_label")}
          />
          <Form.Save text={t("settings.subjects.save")} />
        </FormContainer.Form>
      </section>
    </div>
  );
}
