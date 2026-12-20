import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";
import { makersAPI } from "api";
import loadEntity from "lib/react-router/loaders/loadEntity";
import { useConfirmation } from "hooks";
import Form from "components/global/form";
import FormContainer from "components/global/form/Container";
import Layout from "components/backend/layout";
import Dialog from "components/global/dialog";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const handle = { drawer: true };

export const loader = async ({ params, context, url }) => {
  return loadEntity({
    context,
    fetchFn: () => makersAPI.show(params.id),
    url
  });
};

export const action = intentAction({
  save: {
    mutation: ({ data, params }) => makersAPI.update(params.id, data)
  },
  destroy: {
    mutation: ({ params }) => makersAPI.destroy(params.id),
    redirectTo: () => "/backend/records/makers"
  }
});

export default function MakersEdit({ loaderData: maker }) {
  const { t } = useTranslation();
  const fetcher = useFetcher();
  const { confirm, confirmation } = useConfirmation();

  const { submit } = useActionSubmit();

  const handleDestroy = () => {
    confirm({
      heading: t("modals.delete_maker"),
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
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <section>
        <Layout.DrawerHeader
          title={maker.attributes.fullName}
          buttons={[
            {
              onClick: handleDestroy,
              icon: "delete32",
              label: t("actions.delete"),
              entity: maker,
              ability: "delete",
              className: "utility-button__icon--notice"
            }
          ]}
        />
        <FormContainer.Form
          fetcher={fetcher}
          model={maker}
          className="form-secondary"
          notifyOnSuccess
        >
          <Form.TextInput
            label={t("records.makers.title")}
            name="attributes[prefix]"
            placeholder={t("records.makers.title")}
            focusOnMount
            wide
          />
          <Form.TextInput
            label={t("records.makers.first_name")}
            name="attributes[firstName]"
            placeholder={t("records.makers.first_name")}
            wide
          />
          <Form.TextInput
            label={t("records.makers.middle_name")}
            name="attributes[middleName]"
            placeholder={t("records.makers.middle_name")}
            wide
          />
          <Form.TextInput
            label={t("records.makers.last_name")}
            name="attributes[lastName]"
            placeholder={t("records.makers.last_name")}
            wide
          />
          <Form.TextInput
            label={t("records.makers.suffix")}
            name="attributes[suffix]"
            placeholder={t("records.makers.suffix")}
            wide
          />
          <Form.Upload
            layout="square"
            accepts="images"
            label={t("records.makers.avatar")}
            readFrom="attributes[avatarStyles][small]"
            name="attributes[avatar]"
            remove="attributes[removeAvatar]"
            wide
          />
          <Form.Save text={t("records.makers.submit_label")} />
        </FormContainer.Form>
      </section>
    </>
  );
}
