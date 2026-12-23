import { render, screen, waitFor } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";
import { AppContext } from "contexts";
import Iframe from ".";

const ID = "0b0e3c1e-5a0f-4c39-9d2f-0a4a5c1c9f10";
const SRC = `https://h5p.test/embed/${ID}`;

function renderNode(attributes, { user = null, embedUrl = null } = {}) {
  const requests = [];
  const Stub = createRoutesStub([
    { path: "/", Component: () => <Iframe attributes={attributes} /> },
    {
      path: "/data/resources/:id/h5p-embed",
      loader: ({ params }) => {
        requests.push(params.id);
        return { data: { attributes: { h5pEmbedUrl: embedUrl } }, meta: null };
      }
    }
  ]);
  const settings = {
    attributes: { calculated: { h5pUrl: "https://h5p.test" } }
  };
  render(
    <AppContext value={{ settings, auth: { user }, pages: null }}>
      <Stub />
    </AppContext>
  );
  return requests;
}

describe("an iframe in a text", () => {
  it("shows an H5P activity to the public without asking the API", async () => {
    const requests = renderNode({ src: SRC, title: "Quiz" });
    expect(await screen.findByTitle("Quiz")).toHaveAttribute("src", SRC);
    expect(requests).toEqual([]);
  });

  it("gets someone who's signed in their own address first", async () => {
    const requests = renderNode(
      { src: SRC, title: "Quiz" },
      { user: { id: "1" }, embedUrl: `${SRC}?t=personal` }
    );
    expect(await screen.findByTitle("Quiz")).not.toHaveAttribute("src", SRC);
    await waitFor(() =>
      expect(screen.getByTitle("Quiz")).toHaveAttribute(
        "src",
        `${SRC}?t=personal`
      )
    );
    expect(requests).toEqual([ID]);
  });

  it("leaves other iframes as they were", async () => {
    renderNode({
      src: "https://example.test/video",
      title: "Video",
      width: "400",
      height: "300"
    });
    const frame = await screen.findByTitle("Video");
    expect(frame).not.toHaveAttribute("width");
    expect(frame.parentElement).toHaveClass("responsive-iframe");
    expect(frame.parentElement).toHaveStyle({ aspectRatio: "400 / 300" });
  });
});
