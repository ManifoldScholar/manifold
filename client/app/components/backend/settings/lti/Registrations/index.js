import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { useFocusAfterRemoval, useNotifications } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";
import withConfirmation from "components/hoc/withConfirmation";
import EntitiesList, {
  LtiRegistrationRow
} from "components/backend/list/EntitiesList";

// Rendered by routes/backend/settings/integrations, whose loader provides the
// registrations and whose action handles these intents.
function Registrations({ registrations, confirm }) {
  const { t } = useTranslation();
  const { submit } = useActionSubmit();

  const { listRef, rememberRemoval } = useFocusAfterRemoval(registrations);

  const { addNotification } = useNotifications();

  const notifyTransitionError = detail =>
    addNotification({
      id: "LTI_REGISTRATION_TRANSITION_ERROR",
      level: 2,
      heading: t("settings.lti.registrations.transition_error_heading"),
      body: detail || t("settings.lti.registrations.transition_error"),
      expiration: 5000
    });

  // The API explains invalid transitions in `errors[0].detail`. The page
  // reloads either way, in case the state changed elsewhere.
  const transition = intent => async registration => {
    try {
      await submit(intent, { id: registration.id });
    } catch (error) {
      notifyTransitionError(error?.body?.errors?.[0]?.detail);
    }
  };

  const onApprove = transition("approveRegistration");
  const onDeny = transition("denyRegistration");
  const onBlock = transition("blockRegistration");

  const onDelete = registration => {
    const { name, issuer } = registration.attributes;
    const heading = t("modals.delete_lti_registration", {
      name: name || issuer
    });
    // Blocks are stored on the registration, so deleting it lifts the block.
    const message =
      registration.attributes.currentState === "blocked"
        ? t("modals.delete_lti_registration_blocked_body")
        : t("modals.confirm_body");
    if (confirm)
      confirm(heading, message, async () => {
        rememberRemoval(registration.id);
        await submit("destroyRegistration", { id: registration.id });
      });
  };

  if (!registrations) return null;

  return (
    <EntitiesList
      wrapperRef={listRef}
      aria-label={t("settings.lti.registrations.header")}
      instructions={t("settings.lti.registrations.instructions")}
      title={t("settings.lti.registrations.header")}
      titleStyle="section"
      entityComponent={LtiRegistrationRow}
      entityComponentProps={{ onApprove, onDeny, onBlock, onDelete }}
      entities={registrations}
      emptyMessage={t("settings.lti.registrations.empty")}
    />
  );
}

Registrations.displayName = "Settings.Lti.Registrations";

Registrations.propTypes = {
  registrations: PropTypes.array,
  confirm: PropTypes.func.isRequired
};

export default withConfirmation(Registrations);
