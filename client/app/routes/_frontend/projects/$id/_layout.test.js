import { describe, expect, it } from "vitest";
import { loaderArgs, thrownBy } from "app/test/loaderArgs";
import mockApi from "app/test/mockApi";
import { loader } from "./_layout";

describe("project layout loader", () => {
  it("loads the project", async () => {
    mockApi({ "GET /api/v1/projects/moby": { data: { id: "1" } } });
    const args = loaderArgs("/projects/moby", { params: { id: "moby" } });
    expect(await loader(args)).toMatchObject({ id: "1" });
  });

  it.each([
    ["/projects/all?page=2", "all", "/projects?page=2"],
    [
      "/projects/project-collections",
      "project-collections",
      "/project-collections"
    ]
  ])("redirects the old path %s", async (path, id, location) => {
    const args = loaderArgs(path, { params: { id } });
    expect((await thrownBy(() => loader(args))).location).toBe(location);
  });
});
