import { describe, expect, it } from "vitest";
import { projectsAPI } from "api";
import { loaderArgs } from "app/test/loaderArgs";
import mockApi from "app/test/mockApi";
import { resourcePath } from "hooks/useResourceLoader";
import resourceLoader from "./resourceLoader";

const loader = resourceLoader(({ query, params }) =>
  projectsAPI.resources(params.id, query.filters, query.pagination)
);

const args = path => loaderArgs(path, { params: { id: "1" } });

describe("resourceLoader", () => {
  it("passes the params resourcePath put in the URL to the API", async () => {
    const api = mockApi({
      "GET /api/v1/projects/1/relationships/resources": {
        data: [{ id: "r1" }],
        meta: { pagination: { totalCount: 1 } }
      }
    });
    const path = resourcePath("/data/projects/1/resources", {
      filters: { tag: ["a", "b"] },
      pagination: { number: 2, size: 5 }
    });

    const result = await loader(args(path));

    expect(result).toEqual({
      data: [{ id: "r1" }],
      meta: { pagination: { totalCount: 1 } }
    });
    const url = new URL(api.mock.calls[0][0]);
    expect(url.searchParams.get("page[number]")).toBe("2");
    expect(url.searchParams.get("filter[tag][1]")).toBe("b");
  });

  it("returns an error, rather than throwing, when the API fails", async () => {
    mockApi({
      "GET /api/v1/projects/1/relationships/resources": {
        status: 403,
        errors: [{ detail: "Not allowed" }]
      }
    });
    expect(await loader(args("/data/projects/1/resources"))).toEqual({
      data: null,
      meta: null,
      error: "Not allowed"
    });
  });
});
