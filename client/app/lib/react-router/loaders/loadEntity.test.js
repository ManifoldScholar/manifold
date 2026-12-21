import { beforeEach, describe, expect, it, vi } from "vitest";
import { projectsAPI } from "api";
import { buildUser, loaderArgs, thrownBy } from "app/test/loaderArgs";
import mockApi from "app/test/mockApi";
import loadEntity from "./loadEntity";

const endpoint = "GET /api/v1/projects/moby";
const fetchFn = () => projectsAPI.show("moby");

describe("loadEntity", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("returns the entity with its relationships filled in", async () => {
    mockApi({
      [endpoint]: {
        data: {
          id: "1",
          type: "projects",
          attributes: { slug: "moby" },
          relationships: { creators: { data: [{ id: "2", type: "makers" }] } }
        },
        included: [{ id: "2", type: "makers", attributes: { name: "Herman" } }]
      }
    });
    const project = await loadEntity({ ...loaderArgs(), fetchFn });
    expect(project.relationships.creators[0].attributes.name).toBe("Herman");
  });

  it("sends the visitor's token to the API", async () => {
    const api = mockApi({ [endpoint]: { data: { id: "1" } } });
    await loadEntity({ ...loaderArgs("/", { user: buildUser() }), fetchFn });
    expect(api.mock.calls[0][1].headers.Authorization).toBe("Bearer token");
  });

  it("responds with the API's status when the entity isn't found", async () => {
    const errors = [{ detail: "Couldn't find Project" }];
    mockApi({ [endpoint]: { status: 404, errors } });
    const thrown = await thrownBy(() =>
      loadEntity({ ...loaderArgs(), fetchFn })
    );
    expect(thrown).toEqual({ status: 404, data: { errors } });
  });

  it("responds with 404 when the API returns no entity", async () => {
    mockApi({ [endpoint]: { data: null } });
    const thrown = await thrownBy(() =>
      loadEntity({ ...loaderArgs(), fetchFn })
    );
    expect(thrown.status).toBe(404);
  });

  it("sends anonymous visitors to log in on a 401", async () => {
    mockApi({ [endpoint]: { status: 401, errors: [] } });
    const thrown = await thrownBy(() =>
      loadEntity({ ...loaderArgs("/projects/moby"), fetchFn })
    );
    expect(thrown.location).toBe("/login?redirect_uri=%2Fprojects%2Fmoby");
  });

  it("returns users to the project when part of it is restricted", async () => {
    mockApi({
      [endpoint]: { status: 403, errors: [{ project: { slug: "moby" } }] }
    });
    const args = loaderArgs("/read/a-text", { user: buildUser() });
    const thrown = await thrownBy(() => loadEntity({ ...args, fetchFn }));
    expect(thrown.location).toBe(
      "/projects/moby?projectAuthorizationError=true"
    );
  });

  it("doesn't redirect the project's own page to itself", async () => {
    mockApi({
      [endpoint]: { status: 403, errors: [{ project: { slug: "moby" } }] }
    });
    const args = loaderArgs("/projects/moby", { user: buildUser() });
    const thrown = await thrownBy(() => loadEntity({ ...args, fetchFn }));
    expect(thrown.status).toBe(403);
  });

  it("responds with 503 when the API can't be reached", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("no network")));
    const thrown = await thrownBy(() =>
      loadEntity({ ...loaderArgs(), fetchFn })
    );
    expect(thrown.status).toBe(503);
  });
});
