import { useTranslation } from "react-i18next";
import { commentsAPI } from "api";
import loadEntity from "lib/react-router/loaders/loadEntity";
import useConfirmation from "hooks/useConfirmation";
import Layout from "components/backend/layout";
import Dialog from "components/global/dialog";

import {
  FlagsList,
  Body,
  Metadata
} from "components/backend/annotation/detail";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const handle = { drawer: true };

export const loader = async ({ params, context, url }) => {
  return loadEntity({
    context,
    fetchFn: () => commentsAPI.show(params.id),
    url
  });
};

export const action = intentAction({
  resolveFlags: ({ params }) => commentsAPI.resolveAllFlags(params.id),
  destroy: {
    mutation: ({ params }) => commentsAPI.destroy(params.id),
    redirectTo: () => "/backend/records/comments"
  }
});

export default function CommentDetail({ loaderData: comment }) {
  const { t } = useTranslation();
  const { confirm, confirmation } = useConfirmation();

  const { submit } = useActionSubmit();

  const onDelete = () => {
    confirm({
      heading: t("modals.delete_comment"),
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

  const handleResolveFlags = () => {
    confirm({
      heading: t("modals.resolve_flags"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        await submit("resolveFlags");
        closeDialog();
      }
    });
  };

  const { attributes, relationships } = comment;

  const {
    body,
    flagsCount,
    unresolvedFlagsCount,
    resolvedFlagsCount,
    createdAt,
    subjectId,
    subjectTitle,
    subjectTextTitle,
    subjectTextSlug,
    subjectTextSectionId,
    subjectType,
    projectSlug
  } = attributes;

  const { creator, flags } = relationships;

  const viewProps =
    subjectType === "Resource"
      ? !!projectSlug && !!subjectId
        ? {
            path: `/projects/${projectSlug}/resource/${subjectId}`
          }
        : null
      : !!subjectTextSlug && !!subjectTextSectionId
        ? {
            path: `/read/${subjectTextSlug}/section/${subjectTextSectionId}#annotation-${subjectId}`
          }
        : null;

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <section>
        <Layout.DrawerHeader
          title={t("records.comments.detail_header")}
          buttons={[
            {
              label: viewProps
                ? "actions.view"
                : "records.comments.view_unavailable",
              icon: viewProps ? "eyeOpen32" : "eyeClosed32",
              disabled: !viewProps,
              ...viewProps
            },
            {
              label: t("actions.delete"),
              icon: "delete24",
              ability: "delete",
              entity: comment,
              onClick: onDelete
            },
            ...(unresolvedFlagsCount
              ? [
                  {
                    label: t("records.annotations.resolve_all_label"),
                    icon: "circleMinus24",
                    ability: "update",
                    entity: comment,
                    onClick: handleResolveFlags
                  }
                ]
              : [])
          ]}
        />
        {!!flagsCount && (
          <FlagsList
            flags={flags}
            resolvedFlagsCount={resolvedFlagsCount}
            unresolvedFlagsCount={unresolvedFlagsCount}
          />
        )}
        <Body body={body} />
        <Metadata
          creator={creator}
          createdAt={createdAt}
          subjectTitle={subjectTitle}
          textTitle={subjectTextTitle}
          isComment
        />
      </section>
    </>
  );
}
