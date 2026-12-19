import { describe, expect, it } from "vitest";
import formatError from "./formatError";

describe("formatError", () => {
  const denied = {
    status: 403,
    data: { errors: [{ detail: "You are not authorized to read Project 1." }] }
  };

  it("names what the visitor can't read", () => {
    const { userMessage, hideStatus } = formatError(denied, "/projects/1");
    expect(hideStatus).toBe(true);
    expect(userMessage).toEqual([
      "errors.access_denied.authorization",
      { title: "Project 1" }
    ]);
  });

  it.each([
    ["/groups/1", "errors.access_denied.authorization_reading_group"],
    [
      "/backend/groups/1",
      "errors.access_denied.authorization_admin_reading_group"
    ]
  ])("has its own message for %s", (pathname, message) => {
    expect(formatError(denied, pathname).userMessage).toBe(message);
  });

  it("describes missing pages", () => {
    const { fatalError } = formatError({ status: 404 });
    expect(fatalError.error).toMatchObject({
      status: 404,
      heading: "Page not found"
    });
  });

  it("describes exceptions", () => {
    const { fatalError } = formatError(new TypeError("x is not a function"));
    expect(fatalError.type).toBe("JS_EXCEPTION");
    expect(fatalError.error.body).toBe('"TypeError: x is not a function"');
  });

  it.each([["a string"], [null], [undefined]])("copes with %j", error => {
    expect(formatError(error).fatalError.type).toBe("UNKNOWN_ERROR");
  });
});
