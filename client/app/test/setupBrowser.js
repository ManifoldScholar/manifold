import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";

// root.jsx provides these in the app. Configuration has to exist before
// lib/config.js loads, hence the dynamic imports.
window.__MANIFOLD_CONFIG__ = {
  clientUrl: "http://client.test",
  apiUrl: "http://api.test"
};
// jsdom doesn't do layout, so dialogs' focus traps would find nothing visible.
Element.prototype.getClientRects = function getClientRects() {
  return [this.getBoundingClientRect()];
};

await import("utils/i18n");
// The app has import cycles, so some components only load if this comes first.
await import("hooks");

beforeEach(() => {
  const overlays = document.createElement("div");
  overlays.id = "global-overlay-container";
  document.body.append(overlays);
});

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});
