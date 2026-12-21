import { useCallback } from "react";
import { useOutletContext, useParams, redirect } from "react-router";
import { readingGroupsAPI, readingGroupMembershipsAPI } from "api";
import createListClientLoader from "lib/react-router/loaders/createListClientLoader";
import loadList from "lib/react-router/loaders/loadList";
import { useConfirmation } from "hooks";
import { useTranslation } from "react-i18next";
import Dialog from "components/global/dialog";
import MembersTable from "components/frontend/reading-group/tables/Members";
import OutletWithDrawers from "components/global/router/OutletWithDrawers";
import * as Styled from "./styles";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

const DEFAULT_PAGINATION = { page: 1, perPage: 10 };

export const loader = async ({ params, context, url }) => {
  return loadList({
    url,
    context,
    fetchFn: (filters, pagination) =>
      readingGroupsAPI.members(params.id, filters, pagination),
    options: { defaultPagination: DEFAULT_PAGINATION }
  });
};

export const clientLoader = ({ params, serverLoader, url }) => {
  const fetchFn = (filters, pagination) =>
    readingGroupsAPI.members(params.id, filters, pagination);

  const clientLoaderFn = createListClientLoader({
    hydrateKey: "__readingGroupMembersHydrated",
    fetchFn,
    options: { defaultPagination: DEFAULT_PAGINATION }
  });

  return clientLoaderFn({ url, serverLoader });
};

export const action = intentAction({
  destroy: ({ data }) => readingGroupMembershipsAPI.destroy(data.id)
});

function ReadingGroupMembersRoute({ loaderData }) {
  const { data: members = [], meta } = loaderData;
  const readingGroup = useOutletContext();
  const { abilities, currentUserRole } = readingGroup.attributes || {};
  const userIsGroupMember = abilities?.update || currentUserRole !== "none";
  if (!userIsGroupMember) throw redirect(`/groups/${readingGroup.id}`);

  const { id } = useParams();
  const { t } = useTranslation();
  const { confirm, confirmation } = useConfirmation();
  const { submit } = useActionSubmit();

  const removeMember = useCallback(
    membership => {
      const heading = t("messages.membership.destroy_heading");
      const message = t("messages.membership.destroy_message");
      confirm({
        heading,
        message,
        callback: async closeDialog => {
          try {
            await submit("destroy", { id: membership.id });
            closeDialog();
          } catch (err) {
            console.error(err);
          }
        }
      });
    },
    [confirm, t, submit]
  );

  const closeUrl = `/groups/${id}/members`;

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <Styled.Body>
        <MembersTable
          readingGroup={readingGroup}
          members={members}
          pagination={meta?.pagination}
          onRemoveMember={removeMember}
        />
      </Styled.Body>
      <OutletWithDrawers
        drawerProps={{
          closeUrl,
          context: "frontend",
          size: "wide",
          position: "overlay",
          lockScroll: "always"
        }}
        context={readingGroup}
      />
    </>
  );
}

export default ReadingGroupMembersRoute;
