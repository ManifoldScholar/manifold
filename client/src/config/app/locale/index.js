import dateLocales from "./dateLocales";
import { getCoverage, MINIMUM_COVERAGE } from "./coverage";

export const DEFAULT_LANGUAGE = "en-US";

// Webpack bundles every file that matches, so a new language needs no import here.
const files = require.context("./", true, /^\.\/[^/]+\/json\/.+\.json$/);

const strings = {};
files.keys().forEach(path => {
  const language = path.split("/")[1];
  strings[language] = { ...strings[language], ...files(path) };
});

const isAvailable = language =>
  language === DEFAULT_LANGUAGE ||
  getCoverage(strings[DEFAULT_LANGUAGE], strings[language]) >= MINIMUM_COVERAGE;

export const languages = Object.keys(strings).filter(isAvailable);

// Finds the available language for a code that may be in a different form: older
// accounts have "en" saved, for example, where we now use "en-US".
export function resolveLanguage(code) {
  if (languages.includes(code)) return code;
  const base = code?.split("-")[0];
  return (
    languages.find(language => language.split("-")[0] === base) ??
    DEFAULT_LANGUAGE
  );
}

export default Object.fromEntries(
  languages.map(language => [
    language,
    {
      translation: {
        ...strings[language],
        date_fns: dateLocales[language] ?? dateLocales[DEFAULT_LANGUAGE]
      }
    }
  ])
);
