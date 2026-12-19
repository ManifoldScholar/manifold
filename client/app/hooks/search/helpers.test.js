import { describe, expect, it } from "vitest";
import {
  hasSearchableQuery,
  parseQueryFromUrl,
  scopeToPatch,
  serializeQueryToUrl
} from "./helpers";

describe("search queries", () => {
  it("survive a round trip through the URL", () => {
    const query = {
      keyword: "white whale",
      scope: "project",
      facets: ["Text", "Annotation"],
      page: 2,
      perPage: 50,
      project: "p",
      text: "t",
      textSection: "s",
      order: "relevance"
    };
    expect(parseQueryFromUrl(serializeQueryToUrl(query))).toEqual(query);
  });

  it("leave defaults out of the URL", () => {
    const query = parseQueryFromUrl("?keyword=whale");
    expect(serializeQueryToUrl(query)).toBe("keyword=whale");
  });

  it("need a keyword", () => {
    expect(hasSearchableQuery(parseQueryFromUrl(""))).toBeFalsy();
    expect(hasSearchableQuery({ keyword: "  " })).toBeFalsy();
    expect(hasSearchableQuery({ keyword: "whale" })).toBeTruthy();
  });

  it("clear the previous scope when it changes", () => {
    const scopes = [
      { value: "text", paramName: "text", paramValue: "t" },
      { value: "project", paramName: "project", paramValue: "p" },
      { value: "all" }
    ];
    expect(scopeToPatch("text", scopes)).toEqual({
      scope: "text",
      text: "t",
      project: null
    });
    expect(scopeToPatch("all", scopes)).toEqual({
      scope: "all",
      text: null,
      project: null
    });
  });
});
