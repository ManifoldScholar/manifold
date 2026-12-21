import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import translations, {
  DEFAULT_LANGUAGE,
  resolveLanguage
} from "config/app/locale";

const STORAGE_KEY = "manifold-language";

// Remembers the choice of a visitor who isn't logged in. Storage can be unavailable,
// e.g. if the browser blocks it.
export const getStoredLanguage = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

export const storeLanguage = language => {
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // The choice lasts until the page is reloaded.
  }
};

export const updateI18n = lang => {
  const language = resolveLanguage(lang);
  if (i18n.language !== language) {
    i18n.changeLanguage(language);
  }
};

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    // debug: true,
    lng: DEFAULT_LANGUAGE,
    resources: translations,
    interpolation: {
      escapeValue: false
    },
    fallbackLng: {
      default: [DEFAULT_LANGUAGE]
    },
    react: {
      transSupportBasicHtmlNodes: true
    }
  });

if (__BROWSER__) {
  i18n.on("languageChanged", language => {
    document.documentElement.lang = language;
  });
}

export default i18n;
