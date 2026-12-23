import { useId, useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import * as Styled from "./styles";

const escape = text =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");

function CopyField({ label, value }) {
  const { t } = useTranslation();
  const id = useId();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Browsers can refuse. The field can still be copied by hand.
      setCopied(false);
    }
  };

  return (
    <Styled.CopyField>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        readOnly
        value={value}
        onFocus={event => event.target.select()}
      />
      <button type="button" className="button-secondary" onClick={copy}>
        {copied ? t("resources.h5p.copied") : t("resources.h5p.copy")}
        <span className="screen-reader-text">{` ${label}`}</span>
      </button>
    </Styled.CopyField>
  );
}

CopyField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired
};

/** Addresses for showing the activity in a text or on another site. */
export default function H5pShare({ embedUrl, title }) {
  const { t } = useTranslation();
  // Someone who can see a private activity gets an address with a personal
  // token. Never offer that one for sharing.
  const [link, token] = embedUrl.split("?");
  const code = `<iframe src="${link}" title="${escape(
    title ?? ""
  )}" width="100%" height="500" allow="fullscreen" style="border:0"></iframe>`;

  return (
    <Styled.Share>
      <p>
        {token
          ? t("resources.h5p.share_private")
          : t("resources.h5p.share_public")}
      </p>
      <CopyField label={t("resources.h5p.link")} value={link} />
      <CopyField label={t("resources.h5p.embed_code")} value={code} />
    </Styled.Share>
  );
}

H5pShare.displayName = "Resource.Form.Kind.H5p.Share";

H5pShare.propTypes = {
  embedUrl: PropTypes.string.isRequired,
  title: PropTypes.string
};
