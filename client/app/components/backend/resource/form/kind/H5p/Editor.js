import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import H5pFrame from "components/global/H5pFrame";
import useBeforeSubmit from "hooks/useBeforeSubmit";
import useResourceLoader from "hooks/useResourceLoader";
import * as Styled from "./styles";

const SAVE_TIMEOUT = 60000;

/**
 * H5P's editor, from the H5P service, in an iframe. It has no Save button of its
 * own: saving the form saves the activity first.
 */
export default function H5pEditor({ resourceId }) {
  const { t } = useTranslation();
  const { data, loaded } = useResourceLoader(
    `/data/resources/${resourceId}/h5p-editor`
  );
  // Reloading the page's data makes a new address, with a new token. The frame
  // keeps the first, and so must anything that talks to it.
  const [url, setUrl] = useState(null);
  if (!url && data?.url) setUrl(data.url);

  const frame = useRef(null);
  const setFrame = useCallback(el => {
    frame.current = el;
  }, []);
  const pendingSave = useRef(null);
  const [ready, setReady] = useState(false);
  const [unsaved, setUnsaved] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!url) return;
    const { origin } = new URL(url);

    const onMessage = event => {
      if (event.origin !== origin) return;
      if (event.source !== frame.current?.contentWindow) return;
      const type = event.data?.type;
      if (type === "h5p:ready") setReady(true);
      if (type === "h5p:changed") setUnsaved(true);
      if (type === "h5p:saved") pendingSave.current?.resolve();
      if (type === "h5p:error")
        pendingSave.current?.reject(new Error(event.data.message));
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [url]);

  const save = async () => {
    // No content type has been chosen yet, so there's no activity to save
    if (!ready) return;

    setFailed(false);
    let timer;
    try {
      await new Promise((resolve, reject) => {
        pendingSave.current = { resolve, reject };
        timer = setTimeout(() => reject(new Error("timeout")), SAVE_TIMEOUT);
        frame.current.contentWindow.postMessage(
          { type: "h5p:save" },
          new URL(url).origin
        );
      });
      setUnsaved(false);
    } catch (error) {
      setFailed(true);
      frame.current?.scrollIntoView({ block: "nearest" });
      throw error;
    } finally {
      clearTimeout(timer);
      pendingSave.current = null;
    }
  };

  useBeforeSubmit(save, { unsaved });

  if (loaded && !url)
    return (
      <Styled.Error role="alert">{t("resources.h5p.no_editor")}</Styled.Error>
    );

  return (
    <Styled.Editor>
      <div role="alert">
        {failed && (
          <Styled.Error>{t("resources.h5p.save_failed")}</Styled.Error>
        )}
      </div>
      {url && (
        <H5pFrame
          src={url}
          title={t("resources.h5p.editor_title")}
          allow="fullscreen; clipboard-read; clipboard-write"
          ref={setFrame}
        />
      )}
    </Styled.Editor>
  );
}

H5pEditor.displayName = "Resource.Form.Kind.H5p.Editor";

H5pEditor.propTypes = {
  resourceId: PropTypes.string.isRequired
};
