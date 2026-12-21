import { describe, expect, it } from "vitest";
import { resolveAuthRedirect } from "./authRedirect";

describe("resolveAuthRedirect", () => {
  it.each([
    ["", "/"],
    ["redirect_path=/my/notes", "/my/notes"],
    ["redirect_type=Project&redirect_id=moby", "/projects/moby"],
    [
      "?redirect_type=Resource&redirect_id=map&parent=moby",
      "/projects/moby/resource/map"
    ],
    ["redirect_type=Unknown&redirect_id=1", "/"]
  ])("resolves %j to %s", (query, path) => {
    expect(resolveAuthRedirect(query)).toBe(path);
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    // eslint-disable-next-line no-script-url -- it has to be refused
    "javascript:alert(1)"
  ])("never leaves the site for %s", path => {
    const query = new URLSearchParams({ redirect_path: path });
    expect(resolveAuthRedirect(query)).toBe("/");
  });
});
