import { useTranslation } from "react-i18next";
import { useFetcher, useOutletContext } from "react-router";
import { userGroupEntitlementsAPI } from "api";
import formAction from "lib/react-router/helpers/formAction";
import Layout from "components/backend/layout";
import EntitlementForm from "components/backend/user-group/EntitlementForm";

export const handle = { drawer: true };

export const action = formAction({
  mutation: ({ data, params }) =>
    userGroupEntitlementsAPI.create({ data, userGroupId: params.id }),
  redirectTo: ({ params }) =>
    `/backend/records/user-groups/${params.id}/entitlements`
});

export default function UserGroupEntitlementNew() {
  const { t } = useTranslation();
  const { userGroup } = useOutletContext();
  const fetcher = useFetcher();

  return (
    <section>
      <Layout.DrawerHeader
        title={t("records.user_groups.entitlements.add_header")}
        instructions={t("records.user_groups.entitlements.add_instructions")}
      />
      <EntitlementForm userGroup={userGroup} fetcher={fetcher} />
    </section>
  );
}
