import { describe, expect, it, vi } from "vitest";
import { projectsAPI, textsAPI } from "api";
import { loaderArgs, thrownBy } from "app/test/loaderArgs";
import mockApi from "app/test/mockApi";
import loadAllPages from "./loadAllPages";
import loadList from "./loadList";
import loadParallelLists from "./loadParallelLists";
import parseListParams from "./parseListParams";

const silenceErrors = () =>
  vi.spyOn(console, "error").mockImplementation(() => {});

describe("parseListParams", () => {
  const parse = (search, options) =>
    parseListParams(new URL(`http://client.test/${search}`), options);

  it("separates filters from pagination", () => {
    expect(parse("?keyword=whale&page=3&perPage=10")).toEqual({
      filters: { keyword: "whale" },
      pagination: { number: 3, size: 10 }
    });
  });

  it("uses the defaults for whatever the URL leaves out", () => {
    const options = {
      defaultFilters: { order: "title", draft: "false" },
      defaultPagination: { page: 1, perPage: 5 }
    };
    expect(parse("?order=created", options)).toEqual({
      filters: { order: "created", draft: "false" },
      pagination: { number: 1, size: 5 }
    });
  });

  it("returns arrays for repeated keys and for array keys", () => {
    const { filters } = parse("?kind=a&kind=b&formats=epub", {
      arrayKeys: ["formats"]
    });
    expect(filters).toEqual({ kind: ["a", "b"], formats: ["epub"] });
  });

  it("reads additional, nested pagination", () => {
    const { pagination } = parse("?collections=2", {
      additionalPagination: {
        collectionProjects: { numberKey: "collections", defaultSize: 4 }
      }
    });
    expect(pagination.collectionProjects).toEqual({ number: 2, size: 4 });
  });
});

describe("loadList", () => {
  it("requests the filters and page in the URL", async () => {
    const api = mockApi({
      "GET /api/v1/projects": { data: [{ id: "1" }], meta: { total: 1 } }
    });
    const result = await loadList({
      ...loaderArgs("/projects?keyword=whale&page=2"),
      fetchFn: projectsAPI.index
    });
    expect(result).toEqual({ data: [{ id: "1" }], meta: { total: 1 } });
    const { searchParams } = new URL(api.mock.calls[0][0]);
    expect(searchParams.get("filter[keyword]")).toBe("whale");
    expect(searchParams.get("page[number]")).toBe("2");
  });

  it("responds with the API's error status", async () => {
    mockApi({ "GET /api/v1/projects": { status: 500, errors: [] } });
    const thrown = await thrownBy(() =>
      loadList({ ...loaderArgs("/projects"), fetchFn: projectsAPI.index })
    );
    expect(thrown.status).toBe(500);
  });
});

describe("loadParallelLists", () => {
  it("returns an empty list for any request that fails", async () => {
    const log = silenceErrors();
    mockApi({
      "GET /api/v1/projects": { data: [{ id: "1" }] },
      "GET /api/v1/texts": { status: 500, errors: [] }
    });
    const result = await loadParallelLists({
      context: loaderArgs().context,
      fetchFns: {
        projects: () => projectsAPI.index(),
        texts: () => textsAPI.index()
      }
    });
    expect(result.projects.data).toHaveLength(1);
    expect(result.texts).toEqual({ data: [], meta: null });
    expect(log).toHaveBeenCalledOnce();
  });
});

describe("loadAllPages", () => {
  const page = url => Number(url.searchParams.get("page[number]") ?? 1);
  const respond = number => ({
    data: [{ id: String(number) }],
    meta: { pagination: { totalPages: 6 } }
  });
  const load = () =>
    loadAllPages({
      request: projectsAPI.index({}, { number: 1, size: 1 }),
      context: loaderArgs().context
    });

  it("combines every page in order", async () => {
    mockApi({ "GET /api/v1/projects": url => respond(page(url)) });
    const { data } = await load();
    expect(data.map(({ id }) => id)).toEqual(["1", "2", "3", "4", "5", "6"]);
  });

  it("returns the first page when a later one fails", async () => {
    silenceErrors();
    mockApi({
      "GET /api/v1/projects": url =>
        page(url) === 4 ? { status: 500, errors: [] } : respond(page(url))
    });
    const { data } = await load();
    expect(data).toEqual([{ id: "1" }]);
  });
});
