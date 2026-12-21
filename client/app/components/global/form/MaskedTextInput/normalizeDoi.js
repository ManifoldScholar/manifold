export const DOI_PREFIX = "https://doi.org/10.";

const NOT_DOI_CHARS = /[^A-Za-z0-9_.;()\-/]/g;
const KNOWN_PREFIX = /^(?:doi:|(?:https?:\/\/)?(?:dx\.)?doi\.org\/)?(?:10\.)?/i;

/**
 * Turns what someone typed or pasted into a DOI URL: "10.1234/abc",
 * "doi:10.1234/abc" and "http://dx.doi.org/10.1234/abc" all become
 * "https://doi.org/10.1234/abc". Characters a DOI can't contain are dropped.
 * Erasing back into the prefix clears the field.
 */
export default function normalizeDoi(raw) {
  const value = (raw ?? "").replace(/\s/g, "");
  if (
    !value ||
    (value.length < DOI_PREFIX.length && DOI_PREFIX.startsWith(value))
  )
    return "";
  const suffix = value.startsWith(DOI_PREFIX)
    ? value.slice(DOI_PREFIX.length)
    : value.replace(KNOWN_PREFIX, "");
  return DOI_PREFIX + suffix.replace(NOT_DOI_CHARS, "");
}
