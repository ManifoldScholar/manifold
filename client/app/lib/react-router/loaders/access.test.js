import { describe, expect, it } from "vitest";
import { buildUser, loaderArgs, thrownBy } from "app/test/loaderArgs";
import authorize from "./authorize";
import checkLibraryMode from "./checkLibraryMode";
import requireLogin from "./requireLogin";

describe("requireLogin", () => {
  it("sends anonymous visitors to log in, and back afterwards", async () => {
    const { url, context } = loaderArgs("/my/notes?page=2");
    expect(await thrownBy(() => requireLogin(url, context))).toEqual({
      status: 302,
      location: "/login?redirect_uri=%2Fmy%2Fnotes%3Fpage%3D2"
    });
  });

  it("lets logged in users through", () => {
    const { url, context } = loaderArgs("/my/notes", { user: buildUser() });
    expect(requireLogin(url, context)).toBeNull();
  });
});

describe("authorize", () => {
  const project = {
    type: "projects",
    attributes: { abilities: { update: false, manageTexts: true } }
  };

  it("requires a login", async () => {
    const args = loaderArgs("/backend");
    const thrown = await thrownBy(() => authorize({ ...args, kind: "admin" }));
    expect(thrown.location).toBe("/login?redirect_uri=%2Fbackend");
  });

  it("allows any one of the listed abilities", async () => {
    const args = loaderArgs("/backend", { user: buildUser() });
    const ability = ["update", "manageTexts"];
    expect(await authorize({ ...args, entity: project, ability })).toBeNull();
  });

  it("refuses users without the ability, whatever their role", async () => {
    const args = loaderArgs("/backend", { user: buildUser({ kind: "admin" }) });
    const thrown = await thrownBy(() =>
      authorize({ ...args, entity: project, ability: "update" })
    );
    expect(thrown).toEqual({
      status: 403,
      data: { message: "errors.access_denied.authorization_admin" }
    });
  });

  it("tells readers that they have no admin access", async () => {
    const args = loaderArgs("/backend", { user: buildUser() });
    const thrown = await thrownBy(() =>
      authorize({ ...args, kind: ["admin", "editor"] })
    );
    expect(thrown).toEqual({
      status: 403,
      data: { message: "errors.access_denied.no_admin_access" }
    });
  });
});

describe("checkLibraryMode", () => {
  const general = {
    libraryDisabled: true,
    homeRedirectUrl: "https://example.org/home",
    libraryRedirectUrl: "https://example.org/library"
  };

  it("allows requests when the library is enabled", () => {
    expect(checkLibraryMode(loaderArgs("/projects"))).toBeNull();
  });

  it.each([
    ["/", general.homeRedirectUrl],
    ["/projects", general.libraryRedirectUrl]
  ])("redirects %s when the library is disabled", async (path, location) => {
    const args = loaderArgs(path, { settings: { general } });
    const thrown = await thrownBy(() => checkLibraryMode(args));
    expect(thrown.location).toBe(location);
  });

  it("uses the library's redirect for the home page when it has none", async () => {
    const settings = { general: { ...general, homeRedirectUrl: null } };
    const thrown = await thrownBy(() =>
      checkLibraryMode(loaderArgs("/", { settings }))
    );
    expect(thrown.location).toBe(general.libraryRedirectUrl);
  });
});
