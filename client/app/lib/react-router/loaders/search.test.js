import { describe, expect, it, vi } from "vitest";
import { loaderArgs } from "app/test/loaderArgs";
import mockApi from "app/test/mockApi";
import search from "./search";

describe("search", () => {
  it("doesn't query the API without a keyword", async () => {
    const result = await search(loaderArgs("/search?keyword=%20"));
    expect(result).toEqual({ results: null, meta: null });
  });

  it("searches for the query in the URL, limited by the route", async () => {
    const api = mockApi({
      "GET /api/v1/search_results": { data: [{ id: "1" }], meta: {} }
    });
    const { results } = await search({
      ...loaderArgs("/search?keyword=whale&facets=Text,Project&page=3"),
      params: { project: "project-1" }
    });
    expect(results).toEqual([{ id: "1" }]);
    const { searchParams } = new URL(api.mock.calls[0][0]);
    expect(Object.fromEntries(searchParams)).toMatchObject({
      keyword: "whale",
      "facets[0]": "Text",
      "facets[1]": "Project",
      "page[number]": "3",
      project: "project-1"
    });
  });

  it("runs `beforeLoad` first", async () => {
    const beforeLoad = vi.fn().mockRejectedValue(new Error("stop"));
    const args = loaderArgs("/search?keyword=whale");
    await expect(search({ ...args, beforeLoad })).rejects.toThrow("stop");
  });
});
