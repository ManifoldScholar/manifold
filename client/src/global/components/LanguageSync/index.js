import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useFromStore } from "hooks";
import { getStoredLanguage, updateI18n } from "utils/i18n";

// Applies the visitor's language on every page. The server always renders the default
// language, so the first render has to match it and the switch happens afterwards.
export default function LanguageSync() {
  const dispatch = useDispatch();
  const language = useFromStore({ path: "ui.persistent.locale.language" });

  useEffect(() => {
    if (language) {
      updateI18n(language);
      return;
    }
    const storedLanguage = getStoredLanguage();
    if (storedLanguage)
      dispatch({ type: "SET_LOCALE", payload: { language: storedLanguage } });
  }, [dispatch, language]);

  return null;
}

LanguageSync.displayName = "Global.LanguageSync";
