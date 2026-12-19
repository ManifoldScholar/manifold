import { capitalize } from "lodash-es";

export default function entitlementSubjectUrlFromSearchResult(result) {
  return `gid://entitlements/${capitalize(result.attributes.searchableType)}/${
    result.attributes.searchableId
  }`;
}
