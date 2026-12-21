import { describe, expect, it } from "vitest";
import { projectsAPI } from "api";
import { buildUser, loaderArgs, thrownBy } from "app/test/loaderArgs";
import mockApi from "app/test/mockApi";
import intentAction from "./intentAction";

const post = (body, { user = buildUser() } = {}) => {
  const args = loaderArgs("/backend/projects/1", {
    params: { id: "1" },
    user
  });
  const request = new Request(args.url, {
    method: "POST",
    body: JSON.stringify(body)
  });
  return { ...args, request };
};

const action = intentAction({
  save: ({ data, params }) => projectsAPI.update(params.id, data),
  destroy: {
    mutation: ({ params }) => projectsAPI.destroy(params.id),
    redirectTo: () => "/backend/projects/all"
  },
  rename: ({ data, params }) =>
    projectsAPI.update(params.id, { attributes: { title: data.title } })
});

describe("intentAction", () => {
  it("runs the intent named in the body, with the rest as data", async () => {
    const api = mockApi({ "PUT /api/v1/projects/1": { data: { id: "1" } } });
    const result = await action(post({ intent: "rename", title: "Moby" }));
    expect(result).toEqual({ success: true, result: { data: { id: "1" } } });
    expect(JSON.parse(api.mock.calls[0][1].body).data).toEqual({
      attributes: { title: "Moby" }
    });
  });

  it("saves a form submission, which names no intent", async () => {
    const api = mockApi({ "PUT /api/v1/projects/1": { data: { id: "1" } } });
    const attributes = { title: "Moby" };
    expect(await action(post({ attributes }))).toMatchObject({
      success: true
    });
    expect(JSON.parse(api.mock.calls[0][1].body).data).toEqual({
      attributes
    });
  });

  it("redirects where the intent says to", async () => {
    mockApi({ "DELETE /api/v1/projects/1": {} });
    const thrown = await thrownBy(() => action(post({ intent: "destroy" })));
    expect(thrown.location).toBe("/backend/projects/all");
  });

  it("redirects to a path on this site named in the body", async () => {
    mockApi({ "PUT /api/v1/projects/1": { data: { id: "1" } } });
    const body = { intent: "rename", redirectTo: "/backend/projects/1/texts" };
    const thrown = await thrownBy(() => action(post(body)));
    expect(thrown.location).toBe("/backend/projects/1/texts");
  });

  it.each(["//evil.test", "/\\evil.test", "https://evil.test"])(
    "won't redirect off the site, to %s",
    async redirectTo => {
      mockApi({ "PUT /api/v1/projects/1": { data: { id: "1" } } });
      const result = await action(post({ intent: "rename", redirectTo }));
      expect(result.success).toBe(true);
    }
  );

  it("returns the API's errors and status", async () => {
    const errors = [{ detail: "can't be blank" }];
    mockApi({ "PUT /api/v1/projects/1": { status: 422, errors } });
    expect(await action(post({ intent: "rename" }))).toEqual({
      errors,
      status: 422
    });
  });

  it("refuses an intent it doesn't know", async () => {
    const result = await action(post({ intent: "toString" }));
    expect(result.errors[0].detail).toMatch(/unknown intent/i);
  });

  it("refuses anonymous requests when a login is required", async () => {
    const guarded = intentAction(
      { save: () => projectsAPI.update("1", {}) },
      { requireAuth: true }
    );
    const result = await guarded(post({}, { user: null }));
    expect(result.errors[0].detail).toBe("Authentication required");
  });
});
