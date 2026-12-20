import { useTranslation } from "react-i18next";
import { projectsAPI, eventsAPI } from "api";
import loadList from "lib/react-router/loaders/loadList";
import { useListQueryParams, useFocusAfterRemoval } from "hooks";
import useConfirmation from "hooks/useConfirmation";
import Dialog from "components/global/dialog";
import EntitiesList, {
  Search,
  EventRow
} from "components/backend/list/EntitiesList";
import { INIT_SEARCH_PROPS } from "./filters";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const loader = async ({ params, url, context }) => {
  return loadList({
    url,
    context,
    fetchFn: (filters, pagination) =>
      projectsAPI.events(params.id, filters, pagination),
    options: { defaultPagination: { page: 1, perPage: 10 } }
  });
};

export const action = intentAction({
  destroy: ({ data }) => eventsAPI.destroy(data.id)
});

export default function ProjectEvents({ loaderData }) {
  const { t } = useTranslation();
  const { confirm, confirmation } = useConfirmation();
  const { data: events, meta } = loaderData;

  const { searchProps } = useListQueryParams({
    initSize: 10,
    initSearchProps: INIT_SEARCH_PROPS
  });

  const { submit } = useActionSubmit();

  const { listRef, rememberRemoval } = useFocusAfterRemoval(events);

  const handleEventDestroy = event => {
    confirm({
      heading: t("modals.delete_event"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        rememberRemoval(event.id);
        await submit("destroy", { id: event.id });
        closeDialog();
      }
    });
  };

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <EntitiesList
        wrapperRef={listRef}
        entityComponent={EventRow}
        entityComponentProps={{
          destroyHandler: handleEventDestroy
        }}
        entities={events}
        listStyle="tiles"
        showCount
        title={t("projects.activity")}
        titleIcon="BENews64"
        titleStyle="bar"
        titleTag="h2"
        unit={t("glossary.event", {
          count: meta?.pagination?.totalCount
        })}
        pagination={meta?.pagination}
        search={<Search {...searchProps} />}
      />
    </>
  );
}
