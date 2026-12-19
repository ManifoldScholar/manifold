import { afterEach, beforeEach, vi } from "vitest";

// Fail on real requests. Tests that expect some use `mockApi`.
beforeEach(() => {
  vi.stubGlobal("fetch", async url => {
    throw new Error(`Unexpected request to ${url}. Mock it with mockApi().`);
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
