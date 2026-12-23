import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import H5pFrame from ".";

const URL_A = "https://h5p.test/embed/a";

const send = (frame, data, source = frame.contentWindow) =>
  act(() =>
    window.dispatchEvent(
      new MessageEvent("message", { data, source, origin: "https://h5p.test" })
    )
  );

describe("H5pFrame", () => {
  it("takes the height the activity reports, and only from its own frame", () => {
    render(<H5pFrame src={URL_A} title="Quiz" />);
    const frame = screen.getByTitle("Quiz");

    send(frame, { type: "h5p:resize", height: 720 });
    expect(frame.style.height).toBe("720px");

    send(frame, { type: "h5p:resize", height: 99 }, window);
    ["9px; color: red", -5, 1e9, null].forEach(height =>
      send(frame, { type: "h5p:resize", height })
    );
    expect(frame.style.height).toBe("720px");
  });

  it("asks for the height, in case the activity loaded first", () => {
    const post = vi.fn();
    vi.spyOn(
      HTMLIFrameElement.prototype,
      "contentWindow",
      "get"
    ).mockReturnValue({ postMessage: post });
    render(<H5pFrame src={URL_A} title="Quiz" />);
    expect(post).toHaveBeenCalledWith({ type: "h5p:measure" }, "*");
    vi.restoreAllMocks();
  });

  it("speaks the resize protocol of other H5P sites", () => {
    render(<H5pFrame src="https://h5p.org/h5p/embed/1" title="Quiz" />);
    const frame = screen.getByTitle("Quiz");
    const reply = vi
      .spyOn(frame.contentWindow, "postMessage")
      .mockImplementation(() => {});

    send(frame, { context: "h5p", action: "hello" });
    expect(reply).toHaveBeenLastCalledWith(
      { context: "h5p", action: "hello" },
      "https://h5p.test"
    );

    const sizes = { scrollHeight: 640, clientHeight: 300 };
    send(frame, { context: "h5p", action: "prepareResize", ...sizes });
    expect(frame.style.height).toBe("300px");
    expect(reply).toHaveBeenLastCalledWith(
      { context: "h5p", action: "resizePrepared" },
      "https://h5p.test"
    );

    send(frame, { context: "h5p", action: "resize", scrollHeight: 640 });
    expect(frame.style.height).toBe("640px");
  });

  it("doesn't restart the activity when only its token changes", () => {
    const { rerender } = render(<H5pFrame src={`${URL_A}?t=1`} title="Quiz" />);
    rerender(<H5pFrame src={`${URL_A}?t=2`} title="Quiz" />);
    expect(screen.getByTitle("Quiz")).toHaveAttribute("src", `${URL_A}?t=1`);

    rerender(<H5pFrame src="https://h5p.test/embed/b" title="Quiz" />);
    expect(screen.getByTitle("Quiz")).toHaveAttribute(
      "src",
      "https://h5p.test/embed/b"
    );
  });
});
