import { useContext, useId, useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { FormContext } from "contexts";
import { useNotifications } from "hooks";
import useActionSubmit from "hooks/useActionSubmit";
import useResourceLoader from "hooks/useResourceLoader";
import Dialog from "components/global/dialog";
import FormattedDate from "components/global/FormattedDate";
import * as Styled from "./styles";

/**
 * A button that lists the versions kept of a section's text and restores any of
 * them. Goes inside the section's form, whose unsaved text it sends along when
 * restoring, so that the API can keep that as well.
 */
export default function VersionHistory({
  sectionId,
  beforeRestore,
  onRestore,
  onRestoreFailed
}) {
  const { t } = useTranslation();
  const headingId = useId();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(null);
  const { dirtyModel } = useContext(FormContext);
  const { addNotification } = useNotifications();
  const { submit, busy } = useActionSubmit("/actions/text-sections");
  const { data: versions, loaded } = useResourceLoader(
    `/data/sections/${sectionId}/versions`,
    { enabled: open }
  );

  const restore = async versionId => {
    setError(null);
    await beforeRestore();
    try {
      await submit("restoreVersion", {
        id: sectionId,
        versionId,
        unsavedBody: dirtyModel?.attributes?.body
      });
      setOpen(false);
      addNotification({
        id: "SECTION_VERSION_RESTORED",
        level: 0,
        heading: t("texts.versions.restored"),
        expiration: 5000,
        scope: "drawer"
      });
      onRestore();
    } catch (failure) {
      setError(failure.message);
      onRestoreFailed();
    }
  };

  const describe = ({ kind, creatorName }) => {
    if (kind === "unsaved") return t("texts.versions.unsaved");
    return creatorName
      ? t("texts.versions.saved_by", { name: creatorName })
      : t("texts.versions.saved");
  };

  return (
    <>
      <button
        type="button"
        className="button-secondary button-secondary--outlined button-secondary--dull"
        onClick={() => setOpen(true)}
      >
        <span>{t("texts.versions.open")}</span>
      </button>
      {open && (
        <Dialog.Wrapper
          closeCallback={() => setOpen(false)}
          labelledBy={headingId}
          maxWidth={700}
        >
          <div>
            <header className="dialog__header">
              <h2 id={headingId}>{t("texts.versions.heading")}</h2>
            </header>
            <p>{t("texts.versions.instructions")}</p>
            {error && <Styled.Error role="alert">{error}</Styled.Error>}
            {loaded && !versions && (
              <Styled.Error role="alert">
                {t("texts.versions.load_error")}
              </Styled.Error>
            )}
            {versions?.length === 0 && <p>{t("texts.versions.empty")}</p>}
            {versions?.length > 0 && (
              <Styled.List>
                {versions.map(({ id, attributes }) => (
                  <Styled.Item key={id}>
                    <div id={`${headingId}-${id}`}>
                      <FormattedDate
                        date={attributes.createdAt}
                        format="PPP, p"
                      />
                      <Styled.Details>
                        {describe(attributes)}
                        {" · "}
                        {t("texts.versions.word_count", {
                          count: attributes.wordCount
                        })}
                      </Styled.Details>
                    </div>
                    {attributes.current ? (
                      <Styled.Current>
                        {t("texts.versions.current")}
                      </Styled.Current>
                    ) : (
                      <button
                        type="button"
                        className="button-secondary button-secondary--outlined"
                        aria-describedby={`${headingId}-${id}`}
                        disabled={busy}
                        onClick={() => restore(id)}
                      >
                        <span>{t("texts.versions.restore")}</span>
                      </button>
                    )}
                  </Styled.Item>
                ))}
              </Styled.List>
            )}
          </div>
        </Dialog.Wrapper>
      )}
    </>
  );
}

VersionHistory.displayName = "Text.Sections.VersionHistory";

VersionHistory.propTypes = {
  sectionId: PropTypes.string.isRequired,
  beforeRestore: PropTypes.func.isRequired,
  onRestore: PropTypes.func.isRequired,
  onRestoreFailed: PropTypes.func.isRequired
};
