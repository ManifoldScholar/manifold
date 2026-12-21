import { render, screen } from "@testing-library/react";
import { createRoutesStub, Outlet } from "react-router";
import { describe, expect, it } from "vitest";
import useLoaderEntity from "./useLoaderEntity";
import useLoaderCollection from "./useLoaderCollection";

function Reader() {
  const text = useLoaderEntity("texts");
  const sections = useLoaderCollection("textSections");
  return (
    <p>
      {text?.attributes.title ?? "no text"} /{" "}
      {sections?.map(s => s.id).join(",") ?? "no sections"}
    </p>
  );
}

describe("useLoaderEntity and useLoaderCollection", () => {
  it("find records in any matched route's loader data", async () => {
    const Stub = createRoutesStub([
      {
        path: "/read",
        Component: Outlet,
        loader: () => ({
          text: { type: "texts", attributes: { title: "Moby" } }
        }),
        children: [
          {
            path: "section",
            Component: Reader,
            loader: () => ({
              sections: {
                data: [
                  { id: "1", type: "textSections" },
                  { id: "2", type: "textSections" }
                ]
              }
            })
          }
        ]
      }
    ]);

    render(<Stub initialEntries={["/read/section"]} />);

    expect(await screen.findByText("Moby / 1,2")).toBeInTheDocument();
  });
});
