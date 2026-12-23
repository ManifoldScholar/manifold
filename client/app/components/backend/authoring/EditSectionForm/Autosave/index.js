import { useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { FormContext } from "contexts";
import useActionSubmit from "hooks/useActionSubmit";
import useAutosave from "hooks/useAutosave";
import { clearDeviceDraft } from "hooks/useAutosave/deviceDraft";
import FormattedDate from "components/global/FormattedDate";
import VersionHistory from "../VersionHistory";
import * as Styled from "./styles";

/**
 * Autosaves the section's text and says how that's going. Goes inside the
 * section's form.
 */
export default function Autosave({
  section,
  userId,
  recovered,
  onReset,
  triedOffline
}) {
  const { t } = useTranslation();
  const { dirtyModel, actions } = useContext(FormContext);
  const { submit, busy } = useActionSubmit("/actions/text-sections");
  const [error, setError] = useState(null);

  const { status, stop, resume } = useAutosave({
    userId,
    sectionId: section.id,
    body: dirtyModel?.attributes?.body,
    savedBody: section.attributes.body,
    baseBodyHash: section.attributes.bodyHash,
    confirmedBody: recovered?.onServer ? recovered.body : undefined,
    onInterrupted: onReset
  });

  // Make recovered text the form's unsaved text. The form clears its unsaved
  // values in an effect when it mounts, which runs after effects in here, so
  // wait for the render after that.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (mounted && recovered)
      actions.setValue("attributes.body", recovered.body);
  }, [mounted, recovered]); // eslint-disable-line react-hooks/exhaustive-deps -- setValue changes with the form's values

  const reset = () => {
    clearDeviceDraft(userId, section.id);
    onReset();
  };

  const discard = async () => {
    setError(null);
    await stop();
    try {
      await submit("discardDraft", { id: section.id, body: recovered.body });
      reset();
    } catch (failure) {
      setError(failure.message);
      resume();
    }
  };

  const problem = triedOffline || status === "device" || status === "failed";

  return (
    <>
      <VersionHistory
        sectionId={section.id}
        beforeRestore={stop}
        onRestore={reset}
        onRestoreFailed={resume}
      />
      <Styled.Messages>
        {/* Not on the server, whose time zone may not be the author's */}
        {mounted && recovered && (
          <p>
            {t(
              recovered.outdated
                ? "texts.autosave.recovered_outdated"
                : "texts.autosave.recovered"
            )}{" "}
            <FormattedDate date={recovered.savedAt} format="PPP, p" />.{" "}
            <Styled.Discard type="button" onClick={discard} disabled={busy}>
              {t("texts.autosave.discard")}
            </Styled.Discard>
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        {/* Announces problems, but not the routine saves after every pause */}
        <p data-id="autosave-status" aria-live={problem ? "polite" : "off"}>
          {triedOffline && `${t("texts.autosave.save_offline")} `}
          {status && t(`texts.autosave.status.${status}`)}
        </p>
      </Styled.Messages>
    </>
  );
}

Autosave.displayName = "Text.Sections.Autosave";

Autosave.propTypes = {
  section: PropTypes.object.isRequired,
  userId: PropTypes.string.isRequired,
  recovered: PropTypes.object,
  onReset: PropTypes.func.isRequired,
  triedOffline: PropTypes.bool
};
