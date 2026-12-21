import { useTranslation } from "react-i18next";
import { useFetcher, useOutletContext } from "react-router";
import ProjectCollection from "components/backend/project-collection";
import Form from "components/global/form";
import FormContainer from "components/global/form/Container";
import { projectCollectionsAPI } from "api";
import useConfirmation from "hooks/useConfirmation";
import Dialog from "components/global/dialog";
import mergeImageAltText from "lib/react-router/helpers/mergeImageAltText";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const handle = { drawer: true };

export const action = intentAction({
  save: {
    mutation: ({ data, params }) => {
      const relationships = data.relationships?.subjects
        ? { subjects: data.relationships.subjects }
        : {};
      const formatted = {
        relationships,
        attributes: mergeImageAltText(data?.attributes, "hero")
      };
      return projectCollectionsAPI.update(params.id, formatted);
    },
    redirectTo: ({ params }) =>
      `/backend/projects/project-collections/${params.id}`
  },
  destroy: {
    mutation: ({ params }) => projectCollectionsAPI.destroy(params.id),
    redirectTo: () => "/backend/projects/project-collections"
  }
});

export default function ProjectCollectionSettings() {
  const { t } = useTranslation();
  const fetcher = useFetcher();
  const { projectCollection } = useOutletContext() || {};
  const { confirm, confirmation } = useConfirmation();

  const { submit } = useActionSubmit();

  const handleDestroy = () => {
    if (!projectCollection) return;
    confirm({
      heading: t("modals.delete_project_collection"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        await submit("destroy");
        closeDialog();
      }
    });
  };

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <section>
        <FormContainer.Form
          model={projectCollection}
          className="form-secondary project-collection-form"
          fetcher={fetcher}
        >
          <ProjectCollection.Form.Fields handleDestroy={handleDestroy} />
          <Form.Save text={t("project_collections.save_button_label")} />
        </FormContainer.Form>
      </section>
    </>
  );
}
