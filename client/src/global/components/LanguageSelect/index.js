import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { storeLanguage } from "utils/i18n";
import { languages, resolveLanguage } from "config/app/locale";
import { Select } from "global/components/atomic/form";
import { useFromStore } from "hooks";

// Names each language in that language, e.g. "Deutsch". The region is included only
// if there's more than one version of the language.
function getLanguageName(code) {
  const base = code.split("-")[0];
  const versions = languages.filter(l => l.split("-")[0] === base);
  const name = new Intl.DisplayNames([code], { type: "language" }).of(
    versions.length > 1 ? code : base
  );
  return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
}

export default function LanguageSelect() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const language = useFromStore({ path: "ui.persistent.locale.language" });

  if (languages.length < 2) return null;

  // LanguageSync applies the change
  const handleChange = event => {
    const newLanguage = event.target.value;
    storeLanguage(newLanguage);
    dispatch({ type: "SET_LOCALE", payload: { language: newLanguage } });
  };

  return (
    <Select
      label={t("app.language")}
      value={resolveLanguage(language)}
      options={languages.map(code => ({
        value: code,
        label: getLanguageName(code)
      }))}
      onChange={handleChange}
      preIcon="languageGlobe24"
    />
  );
}

LanguageSelect.displayName = "Global.LanguageSelect";
