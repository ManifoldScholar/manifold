import { describe, expect, it } from "vitest";
import { projectsAPI } from "api";
import { buildUser, loaderArgs, thrownBy } from "app/test/loaderArgs";
import mockApi from "app/test/mockApi";
import formAction from "./formAction";
import getApiErrorMessage from "./getApiErrorMessage";
import mergeImageAltText from "./mergeImageAltText";

describe("formAction", () => {
  const actionArgs = (data, options) => {
    const args = loaderArgs("/backend/projects/1", {
      params: { id: "1" },
      ...options
    });
    const request = new Request(args.url, {
      method: "POST",
      body: JSON.stringify(data)
    });
    return { ...args, request };
  };
  const mutation = ({ data, params }) => projectsAPI.update(params.id, data);
  const data = { attributes: { title: "Moby" } };

  it("saves the data and reports success", async () => {
    const api = mockApi({ "PUT /api/v1/projects/1": { data: { id: "1" } } });
    const result = await formAction({ mutation })(actionArgs(data));
    expect(result).toEqual({ success: true });
    expect(JSON.parse(api.mock.calls[0][1].body)).toMatchObject({
      data: { attributes: { title: "Moby" } }
    });
  });

  it("redirects when given somewhere to go", async () => {
    mockApi({ "PUT /api/v1/projects/1": { data: { id: "1" } } });
    const action = formAction({
      mutation,
      redirectTo: ({ result }) => `/backend/projects/${result.data.id}`
    });
    const thrown = await thrownBy(() => action(actionArgs(data)));
    expect(thrown.location).toBe("/backend/projects/1");
  });

  it("returns the API's validation errors to the form", async () => {
    const errors = [{ detail: "can't be blank" }];
    mockApi({ "PUT /api/v1/projects/1": { status: 422, errors } });
    const result = await formAction({ mutation })(actionArgs(data));
    expect(result).toEqual({ errors, status: 422 });
  });

  it("refuses anonymous requests when a login is required", async () => {
    const action = formAction({ mutation, requireAuth: true });
    const result = await action(actionArgs(data));
    expect(result.errors[0].detail).toBe("Authentication required");

    mockApi({ "PUT /api/v1/projects/1": { data: { id: "1" } } });
    const user = buildUser();
    expect(await action(actionArgs(data, { user }))).toEqual({ success: true });
  });
});

describe("getApiErrorMessage", () => {
  it.each([
    [{ body: { errors: [{ detail: "Nope" }] } }, "Nope"],
    [{ body: { errors: ["Nope"] } }, "Nope"],
    [{ body: null }, undefined],
    [undefined, undefined]
  ])("reads %j", (error, message) => {
    expect(getApiErrorMessage(error)).toBe(message);
  });
});

describe("mergeImageAltText", () => {
  it("moves alt text into its image", () => {
    const attributes = { title: "Moby", hero: { id: 1 }, heroAltText: "Whale" };
    expect(mergeImageAltText(attributes, "hero", "avatar")).toEqual({
      title: "Moby",
      hero: { id: 1, altText: "Whale" }
    });
  });
});
