import { useCallback } from "react";
import { useFetcher, useNavigate, useOutletContext } from "react-router";
import { useTranslation } from "react-i18next";
import { contentBlocksAPI } from "api";
import useConfirmation from "hooks/useConfirmation";
import loadEntity from "lib/react-router/loaders/loadEntity";
import FormContainer from "components/global/form/Container";
import Form from "components/global/form";
import Dialog from "components/global/dialog";
import ContentBlock from "components/backend/content-block";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const handle = { drawer: true };

export const loader = async ({ params, context, url }) => {
  return loadEntity({
    context,
    fetchFn: () => contentBlocksAPI.show(params.blockId),
    url
  });
};

// After a delete, the block is gone: don't reload it before the drawer closes
export const shouldRevalidate = ({ json, defaultShouldRevalidate }) =>
  json?.intent === "destroy" ? false : defaultShouldRevalidate;

export const action = intentAction({
  save: {
    mutation: ({ data, params }) =>
      contentBlocksAPI.update(params.blockId, data),
    redirectTo: ({ params }) => `/backend/projects/${params.id}/layout`
  },
  toggleVisibility: ({ data, params }) =>
    contentBlocksAPI.update(params.blockId, {
      attributes: { visible: data.visible }
    }),
  // Not a redirect: the drawer closes with navigate() so the page keeps its
  // scroll position, which a redirect can't ask for.
  destroy: ({ params }) => contentBlocksAPI.destroy(params.blockId)
});

export default function ContentBlockEdit({ loaderData: contentBlock }) {
  const { t } = useTranslation();
  const fetcher = useFetcher();
  const navigate = useNavigate();
  const { project } = useOutletContext() ?? {};
  const { confirm, confirmation } = useConfirmation();

  const { submit } = useActionSubmit();

  const onVisibilityToggle = useCallback(() => {
    if (!contentBlock) return;
    submit("toggleVisibility", {
      visible: !contentBlock.attributes.visible
    }).catch(() => {});
  }, [contentBlock, submit]);

  const onDelete = useCallback(() => {
    confirm({
      heading: t("modals.delete_content_block"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        if (!contentBlock) return;
        await submit("destroy");
        closeDialog();
        navigate(`/backend/projects/${project.id}/layout`, {
          state: { noScroll: true }
        });
      }
    });
  }, [confirm, t, contentBlock, submit, navigate, project]);

  return (
    <section>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <ContentBlock.DrawerHeader
        contentBlock={contentBlock}
        onVisibilityToggle={onVisibilityToggle}
        onDelete={onDelete}
      />
      <FormContainer.Form
        model={contentBlock}
        fetcher={fetcher}
        className="form-secondary"
        notifyOnSuccess
      >
        <ContentBlock.TypeForm contentBlock={contentBlock} project={project} />
        <Form.Save text={t("actions.save")} />
      </FormContainer.Form>
    </section>
  );
}
