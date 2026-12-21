// The share of strings that must be translated before a language is available.
export const MINIMUM_COVERAGE = 0.65;

export function flattenStrings(strings, prefix = "") {
  return Object.fromEntries(
    Object.entries(strings).flatMap(([key, value]) =>
      value && typeof value === "object"
        ? Object.entries(flattenStrings(value, `${prefix}${key}.`))
        : [[`${prefix}${key}`, value]]
    )
  );
}

// Some strings only point to other strings, e.g. "$t(glossary.text_one)", and are the
// same in every language.
function hasWords(string) {
  return /\p{L}/u.test(
    string.replace(/\$t\([^)]*\)|\{\{[^}]*\}\}|<[^>]*>/g, "")
  );
}

// Crowdin can export untranslated strings as English, so a string counts as translated
// only if it differs from the English one. Languages do share some words with English,
// which means that a finished translation scores a little under 1.
export function getCoverage(source, translation) {
  const sourceStrings = flattenStrings(source);
  const translatedStrings = flattenStrings(translation);
  const keys = Object.keys(sourceStrings).filter(key =>
    hasWords(sourceStrings[key])
  );
  const translated = keys.filter(
    key =>
      translatedStrings[key] && translatedStrings[key] !== sourceStrings[key]
  );
  return translated.length / keys.length;
}
