import { useTranslation } from "react-i18next";
import { useFetcher, useOutletContext } from "react-router";
import { userGroupEntitlementsAPI } from "api";
import formAction from "lib/react-router/helpers/formAction";
import Layout from "components/backend/layout";
import EntitlementForm from "components/backend/user-group/EntitlementForm";

export const handle = { drawer: true };

export const action = formAction({
  mutation: ({ data, params }) =>
    userGroupEntitlementsAPI.update({
      id: params.entitlementId,
      userGroupId: params.id,
      data
    }),
  redirectTo: ({ params }) =>
    `/backend/records/user-groups/${params.id}/entitlements`
});

export default function UserGroupEntitlementEdit({ params }) {
  const { t } = useTranslation();
  const { userGroup, entitlements } = useOutletContext();
  const fetcher = useFetcher();

  const entitlement = entitlements?.find(e => e.id === params.entitlementId);

  if (!entitlement) return null;

  const { titlePlaintext } =
    entitlement.relationships?.entitleable?.attributes ?? {};

  return (
    <section>
      <Layout.DrawerHeader
        title={titlePlaintext}
        instructions={t("records.user_groups.entitlements.edit_instructions")}
      />
      <EntitlementForm
        userGroup={userGroup}
        entitlement={entitlement}
        fetcher={fetcher}
      />
    </section>
  );
}
