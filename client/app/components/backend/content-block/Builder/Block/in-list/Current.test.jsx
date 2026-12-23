import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Markdown from "../types/Markdown";
import Current from "./Current";

vi.mock("components/hoc/Authorize", () => ({
  default: ({ children }) => children
}));

const renderBlock = attributes =>
  render(
    <Current
      entity={{
        id: "1",
        type: "markdownBlocks",
        attributes: {
          type: "Content::MarkdownBlock",
          visible: true,
          renderable: true,
          configurable: true,
          hideable: true,
          ...attributes
        }
      }}
      entityCallbacks={{}}
      typeComponent={Markdown}
    />
  );

describe("a Markdown block in the project's block list", () => {
  it("shows its admin title, and names its buttons with it", () => {
    renderBlock({ adminTitle: "Week 1: schedule" });
    expect(screen.getByText("Week 1: schedule")).toBeInTheDocument();
    ["Edit", "Hide", "Delete"].forEach(action =>
      expect(
        screen.getByRole("button", {
          name: `${action} content block "Markdown: Week 1: schedule"`
        })
      ).toBeInTheDocument()
    );
  });

  it("looks as it did before when it has no admin title", () => {
    const { container } = renderBlock({ adminTitle: null });
    expect(container.querySelector("header")).toHaveTextContent(/^Markdown$/);
    expect(
      screen.getByRole("button", { name: 'Edit content block "Markdown"' })
    ).toBeInTheDocument();
  });
});
