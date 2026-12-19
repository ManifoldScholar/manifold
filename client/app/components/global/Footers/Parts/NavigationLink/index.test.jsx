import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import NavigationLink from ".";

const renderLink = item =>
  render(<NavigationLink item={item} />, { wrapper: MemoryRouter });

describe("footer NavigationLink", () => {
  it("links to pages on the site", () => {
    renderLink({ to: "/projects", title: "Projects" });
    const link = screen.getByRole("link", { name: "Projects" });
    expect(link).toHaveAttribute("href", "/projects");
  });

  it("links to other sites", () => {
    renderLink({ href: "https://example.org", title: "Example" });
    const link = screen.getByRole("link", { name: "Example" });
    expect(link).toHaveAttribute("href", "https://example.org");
  });

  it("runs actions by mouse or keyboard", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    renderLink({ onClick, title: "Log In" });
    await user.click(screen.getByRole("button", { name: "Log In" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(3);
    await user.keyboard("a");
    expect(onClick).toHaveBeenCalledTimes(3);
  });
});
