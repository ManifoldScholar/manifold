import { describe, expect, it } from "vitest";
import normalizeDoi from "./normalizeDoi";

describe("normalizeDoi", () => {
  it.each([
    ["1", "https://doi.org/10.1"],
    ["10.1234/abc", "https://doi.org/10.1234/abc"],
    ["doi:10.1234/abc", "https://doi.org/10.1234/abc"],
    ["http://dx.doi.org/10.1234/abc", "https://doi.org/10.1234/abc"],
    ["https://doi.org/10.1234/a b!c", "https://doi.org/10.1234/abc"],
    [
      "https://doi.org/10.1234/(x)_y;z-1.2",
      "https://doi.org/10.1234/(x)_y;z-1.2"
    ]
  ])("turns %j into %j", (input, doi) => {
    expect(normalizeDoi(input)).toBe(doi);
  });

  it("clears the field when the prefix is erased", () => {
    expect(normalizeDoi("https://doi.org/10")).toBe("");
    expect(normalizeDoi("")).toBe("");
    expect(normalizeDoi(null)).toBe("");
  });

  it("keeps the bare prefix", () => {
    expect(normalizeDoi("https://doi.org/10.")).toBe("https://doi.org/10.");
  });
});
