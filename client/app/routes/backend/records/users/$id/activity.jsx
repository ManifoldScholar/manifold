import { useTranslation } from "react-i18next";
import { usersAPI, readingGroupMembershipsAPI, annotationsAPI } from "api";
import { routerContext } from "app/contexts";
import { useConfirmation, useFocusAfterRemoval } from "hooks";
import usePageParam, { readPageParam } from "hooks/usePageParam";
import useActionSubmit from "hooks/useActionSubmit";
import loadParallelLists from "lib/react-router/loaders/loadParallelLists";
import intentAction from "lib/react-router/helpers/intentAction";
import Layout from "components/backend/layout";
import EntitiesList, {
  ReadingGroupMembershipRow,
  AnnotationRow
} from "components/backend/list/EntitiesList";
import Dialog from "components/global/dialog";

const PER_PAGE = 5;
const ANNOTATION_FILTERS = {
  formats: ["annotation"],
  order: "created_at DESC"
};

export const loader = async ({ params, url, context }) => {
  const { settings } = context.get(routerContext) ?? {};
  const rgsDisabled = settings?.attributes?.general?.disableReadingGroups;
  const page = name => ({
    number: readPageParam(url.searchParams, name),
    size: PER_PAGE
  });

  const lists = await loadParallelLists({
    context,
    fetchFns: {
      annotations: () =>
        usersAPI.annotations(
          params.id,
          ANNOTATION_FILTERS,
          page("annotationsPage")
        ),
      ...(rgsDisabled
        ? {}
        : {
            memberships: () =>
              usersAPI.readingGroupMemberships(
                params.id,
                null,
                page("groupsPage")
              )
          })
    }
  });
  return { annotations: lists.annotations, memberships: lists.memberships };
};

export const action = intentAction({
  destroyAnnotation: ({ data }) => annotationsAPI.destroy(data.id),
  destroyMembership: ({ data }) => readingGroupMembershipsAPI.destroy(data.id)
});

export default function UserActivityRoute({ loaderData }) {
  const { t } = useTranslation();
  const { confirm, confirmation } = useConfirmation();
  const { submit } = useActionSubmit();

  const [, setAnnotationsPageNumber] = usePageParam("annotationsPage");
  const [, setRgPageNumber] = usePageParam("groupsPage");

  const { data: annotations, meta: annotationsMeta } = loaderData.annotations;
  const { data: rgMemberships, meta: rgMeta } = loaderData.memberships ?? {};

  const {
    listRef: annotationsListRef,
    rememberRemoval: rememberAnnotationRemoval
  } = useFocusAfterRemoval(annotations);

  const onDeleteAnnotation = id => {
    confirm({
      heading: t("modals.delete_annotation"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        rememberAnnotationRemoval(id);
        await submit("destroyAnnotation", { id });
        closeDialog();
      }
    });
  };

  const { listRef: rgListRef, rememberRemoval: rememberMembershipRemoval } =
    useFocusAfterRemoval(rgMemberships);

  const onDeleteMembership = (id, name, rg) => {
    confirm({
      heading: t("modals.delete_membership_group", { name, rg }),
      message: t("modals.delete_membership_body"),
      callback: async closeDialog => {
        rememberMembershipRemoval(id);
        await submit("destroyMembership", { id });
        closeDialog();
      }
    });
  };

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      {!!rgMemberships && (
        <Layout.BackendPanel flush>
          <EntitiesList
            wrapperRef={rgListRef}
            entityComponent={ReadingGroupMembershipRow}
            entityComponentProps={{ onDelete: onDeleteMembership }}
            entities={rgMemberships}
            title={t("glossary.reading_group_title_case", {
              count: 10
            })}
            titleStyle="section"
            pagination={rgMeta?.pagination}
            paginationTarget={false}
            showCount
            unit={t("glossary.reading_group", {
              count: rgMeta?.pagination.totalCount
            })}
            callbacks={{
              onPageClick: page => () => setRgPageNumber(page)
            }}
          />
        </Layout.BackendPanel>
      )}
      {!!annotations && (
        <Layout.BackendPanel flush={!rgMemberships}>
          <EntitiesList
            wrapperRef={annotationsListRef}
            entityComponent={AnnotationRow}
            entityComponentProps={{
              hideCreator: true,
              onDelete: onDeleteAnnotation
            }}
            entities={annotations}
            pagination={annotationsMeta?.pagination}
            paginationTarget={false}
            showCount
            unit={t("glossary.annotation", {
              count: annotationsMeta?.pagination.totalCount
            })}
            title={t("titles.annotations")}
            titleStyle="section"
            callbacks={{
              onPageClick: page => () => setAnnotationsPageNumber(page)
            }}
          />
        </Layout.BackendPanel>
      )}
    </>
  );
}
