import { describe, expect, it } from "vitest";
import { buildUser, loaderArgs, thrownBy } from "app/test/loaderArgs";
import mockApi from "app/test/mockApi";
import { loader } from "./_layout";

describe("backend project layout loader", () => {
  const args = user =>
    loaderArgs("/backend/projects/1", { params: { id: "1" }, user });
  const respondWith = abilities =>
    mockApi({
      "GET /api/v1/projects/1": {
        data: { id: "1", type: "projects", attributes: { abilities } }
      }
    });

  it("loads the project for anyone who can manage part of it", async () => {
    respondWith({ update: false, manageTexts: true });
    expect(await loader(args(buildUser()))).toMatchObject({ id: "1" });
  });

  it("refuses users who can only read it", async () => {
    respondWith({ read: true });
    const thrown = await thrownBy(() => loader(args(buildUser())));
    expect(thrown.status).toBe(403);
  });

  it("asks anonymous visitors to log in", async () => {
    respondWith({ read: true });
    const thrown = await thrownBy(() => loader(args(null)));
    expect(thrown.location).toBe(
      "/login?redirect_uri=%2Fbackend%2Fprojects%2F1"
    );
  });
});
