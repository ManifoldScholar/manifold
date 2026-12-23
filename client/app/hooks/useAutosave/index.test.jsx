import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import mockApi from "app/test/mockApi";
import { readDeviceDraft } from "./deviceDraft";
import useAutosave, { INTERVAL, PAUSE } from ".";

const path = "/api/v1/text_sections/7/relationships/draft";

let online;
let api;
const sent = () =>
  api.mock.calls
    .filter(([, { method }]) => method === "put")
    .map(([, { body }]) => JSON.parse(body).data.attributes.body);
const discards = () =>
  api.mock.calls.filter(([, { method }]) => method === "delete").length;
const onDevice = () => readDeviceDraft("1", "7")?.body ?? null;
const pass = ms => act(() => vi.advanceTimersByTimeAsync(ms));

const props = {
  userId: "1",
  sectionId: "7",
  savedBody: "saved",
  baseBodyHash: "1",
  onInterrupted: () => {}
};

function setup(overrides) {
  const hook = renderHook(useAutosave, {
    initialProps: { ...props, ...overrides }
  });
  return {
    status: () => hook.result.current.status,
    hook: () => hook.result.current,
    type: (body, more) =>
      hook.rerender({ ...props, ...overrides, body, ...more })
  };
}

describe("useAutosave", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    online = true;
    const respond = () => {
      if (!online) throw new TypeError("Failed to fetch");
      return { data: null };
    };
    api = mockApi({ [`PUT ${path}`]: respond, [`DELETE ${path}`]: respond });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("saves after a pause, and keeps text in the browser until then", async () => {
    const { type, status } = setup();
    expect(status()).toBeNull();

    type("a");
    expect(status()).toBe("unsaved");
    expect(onDevice()).toBe("a");

    act(() => vi.advanceTimersByTime(PAUSE));
    expect(status()).toBe("saving");
    expect(onDevice()).toBe("a");

    await pass(0);
    expect(status()).toBe("saved");
    expect(sent()).toEqual(["a"]);
    expect(onDevice()).toBeNull();
  });

  it("saves at an interval while typing goes on without a pause", async () => {
    const { type } = setup();
    for (let ms = 0; ms <= INTERVAL; ms += PAUSE / 2) {
      type(`typed for ${ms}`);
      await pass(PAUSE / 2); // eslint-disable-line no-await-in-loop -- one after another is the point
    }
    expect(sent()).toEqual([`typed for ${INTERVAL - PAUSE / 2}`]);
  });

  it("keeps text in the browser while offline, and sends it on reconnect", async () => {
    const { type, status } = setup();
    online = false;
    type("a");
    await pass(PAUSE);
    expect(status()).toBe("device");
    expect(onDevice()).toBe("a");

    online = true;
    act(() => window.dispatchEvent(new Event("online")));
    await pass(0);
    expect(status()).toBe("saved");
    expect(onDevice()).toBeNull();
  });

  it("says so when neither the API nor the browser can keep the text", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Full", "QuotaExceededError");
    });
    online = false;
    const { type, status } = setup();
    type("a");
    await pass(PAUSE);
    expect(status()).toBe("failed");
  });

  it("doesn't call text saved if more was typed during the save", async () => {
    const { type, status } = setup();
    type("a");
    act(() => vi.advanceTimersByTime(PAUSE));
    type("ab");
    await pass(0);
    expect(status()).toBe("unsaved");
    expect(onDevice()).toBe("ab");
    await pass(PAUSE);
    expect(sent()).toEqual(["a", "ab"]);
  });

  it("ends the draft once the section is saved, after any save in flight", async () => {
    const { type, status } = setup();
    type("a");
    act(() => vi.advanceTimersByTime(PAUSE));
    type(undefined, { savedBody: "a", baseBodyHash: "2" });
    expect(status()).toBeNull();
    await pass(0);
    expect(api.mock.calls.map(([, { method }]) => method)).toEqual([
      "put",
      "delete"
    ]);
    expect(status()).toBeNull();
    expect(onDevice()).toBeNull();
  });

  it("keeps text typed while the section was being saved", async () => {
    const onInterrupted = vi.fn();
    const { type } = setup({ onInterrupted });
    type("ab");
    type(undefined, { savedBody: "a", baseBodyHash: "2" });
    await pass(0);
    expect(onInterrupted).toHaveBeenCalledOnce();
    expect(onDevice()).toBe("ab");
    expect(discards()).toBe(0);
  });

  it("doesn't resend a recovered draft that the API already has", async () => {
    const { type, status } = setup({ confirmedBody: "draft" });
    type("draft");
    await pass(INTERVAL);
    expect(status()).toBe("saved");
    expect(sent()).toEqual([]);
  });

  it("sends nothing once stopped, until resumed", async () => {
    const { type, hook } = setup();
    type("a");
    await act(() => hook().stop());
    await pass(INTERVAL);
    expect(sent()).toEqual([]);

    act(() => hook().resume());
    await pass(0);
    expect(sent()).toEqual(["a"]);
  });
});
