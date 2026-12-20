import { useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { usersAPI } from "api";
import loadEntity from "lib/react-router/loaders/loadEntity";
import Layout from "components/backend/layout";
import PageHeader from "components/backend/layout/PageHeader";
import Dialog from "components/global/dialog";
import navigation from "helpers/navigation";
import { useConfirmation, useNotifications } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";
import intentAction from "lib/react-router/helpers/intentAction";

export const loader = async ({ params, context, url }) => {
  return loadEntity({
    context,
    fetchFn: () => usersAPI.show(params.id),
    url
  });
};

export const action = intentAction({
  update: ({ data, params }) =>
    usersAPI.update(params.id, { attributes: data.attributes }),
  destroy: {
    mutation: ({ params }) => usersAPI.destroy(params.id),
    redirectTo: () => "/backend/records/users"
  }
});

export default function UserDetailLayout({ loaderData: user }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { confirm, confirmation } = useConfirmation();
  const { addNotification } = useNotifications();

  const [passwordModalOpen, toggleOpen] = useState(false);
  const [passwordModalProps, setModalProps] = useState(null);

  const { submit } = useActionSubmit();

  const handleUserDestroy = () => {
    confirm({
      heading: t("modals.delete_user"),
      message: t("modals.confirm_body"),
      callback: async closeDialog => {
        try {
          await submit("destroy");
          addNotification({
            level: 0,
            id: `USER_DESTROYED_${user.id}`,
            heading: t("notifications.user_delete", {
              name: user.attributes.fullName
            }),
            expiration: 5000
          });
          closeDialog();
        } catch {
          closeDialog();
          navigate("/backend/records/users");
        }
      }
    });
  };

  const handleResetPasswordClick = () => {
    new Promise((resolve, reject) => {
      setModalProps({ resolve, reject });
      toggleOpen(true);
    }).then(
      () => toggleOpen(false),
      () => toggleOpen(false)
    );
  };

  const verifyUser = () => {
    const verified = user.attributes.adminVerified;
    const heading = verified ? t("modals.unverify") : t("modals.verify");
    const message = verified
      ? t("modals.unverify_body")
      : t("modals.verify_body");
    confirm({
      heading,
      message,
      callback: async closeDialog => {
        await submit("update", { attributes: { adminVerified: !verified } });
        closeDialog();
      }
    });
  };

  const unsubscribeUser = () => {
    confirm({
      heading: t("modals.unsubscribe"),
      message: t("modals.unsubscribe_body"),
      callback: async closeDialog => {
        await submit("update", { attributes: { unsubscribe: true } });
        closeDialog();
      }
    });
  };

  const utility = [
    {
      onClick: verifyUser,
      icon: "privacy24",
      label: user?.attributes.adminVerified
        ? t("records.users.block")
        : t("records.users.verify")
    },
    {
      onClick: unsubscribeUser,
      icon: "mail32",
      label: t("records.users.unsubscribe")
    },
    {
      onClick: handleResetPasswordClick,
      icon: "key32",
      label: t("records.users.reset_password")
    },
    {
      label: "actions.delete",
      authorize: "delete",
      icon: "delete32",
      onClick: handleUserDestroy
    }
  ];

  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <PageHeader
        type="user"
        icon="Avatar24"
        title={user.attributes.fullName}
        subtitle={t(`records.users.role_options.${user.attributes.role}`)}
        actions={utility}
        secondaryLinks={navigation.user(user)}
      />
      <Layout.BackendPanel
        sidebar={
          <Layout.SecondaryNav
            links={navigation.user(user)}
            panel
            ariaLabel={t("records.users.settings")}
          />
        }
      >
        <div>
          <Outlet context={{ user }} />
        </div>
      </Layout.BackendPanel>
      {passwordModalOpen ? (
        <Dialog.ResetPassword user={user} {...passwordModalProps} />
      ) : null}
    </>
  );
}
