import { describe, expect, it } from "vitest";
import { buildUser } from "app/test/loaderArgs";
import Authorization from "./authorization";

const authorization = new Authorization();
const as = (user, options) =>
  authorization.authorize({
    authentication: { authenticated: !!user, currentUser: user },
    ...options
  });

describe("Authorization", () => {
  const editor = buildUser({
    kind: "editor",
    classAbilities: { project: { create: true, delete: false } }
  });

  it.each([
    [null, "any", false],
    [null, "unauthenticated", true],
    [null, "none", true],
    [editor, "any", true],
    [editor, "unauthenticated", false],
    [editor, "editor", true],
    [editor, ["admin", "editor"], true],
    [editor, "admin", false]
  ])("checks kinds (case %#)", (user, kind, expected) => {
    expect(as(user, { kind })).toBe(expected);
  });

  it("checks abilities for a type of record", () => {
    expect(as(editor, { entity: "project", ability: "create" })).toBe(true);
    expect(as(editor, { entity: "project", ability: "delete" })).toBe(false);
    expect(as(editor, { entity: "journal", ability: "create" })).toBe(false);
  });

  it("checks abilities for any of several records", () => {
    const entity = [{ attributes: { abilities: { read: true } } }, "project"];
    expect(as(editor, { entity, ability: "read" })).toBe(true);
    expect(as(editor, { entity, ability: "update" })).toBe(false);
  });

  it("requires both the kind and the ability", () => {
    const options = { entity: "project", ability: "create" };
    expect(as(editor, { ...options, kind: "admin" })).toBe(false);
    expect(as(editor, { ...options, kind: "editor" })).toBe(true);
  });

  it("denies by default", () => {
    expect(as(editor, {})).toBe(false);
    expect(as(editor, { entity: null, ability: "read" })).toBe(false);
  });
});
