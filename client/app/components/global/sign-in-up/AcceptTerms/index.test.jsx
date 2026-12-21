import { useState } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppContext } from "app/contexts";
import AcceptTerms from ".";

vi.mock("hooks", () => ({ useSettings: () => null }));

const termsPage = {
  attributes: { purpose: "terms_and_conditions", slug: "terms" }
};

// Stands in for SignInUpInterface, which swaps views through its own state.
function Views({ pages }) {
  const [view, setView] = useState("terms");
  return (
    <AppContext.Provider value={{ pages }}>
      {view === "terms" ? (
        <AcceptTerms handleViewChange={setView} />
      ) : (
        <p>{view} view</p>
      )}
    </AppContext.Provider>
  );
}

describe("AcceptTerms", () => {
  afterEach(() => vi.restoreAllMocks());

  it("goes to the signup form when there are no terms to accept", async () => {
    const error = vi.spyOn(console, "error");
    render(<Views pages={[]} />);
    expect(await screen.findByText("create view")).toBeInTheDocument();
    const logged = error.mock.calls.map(args => String(args[0]));
    expect(logged).not.toContainEqual(
      expect.stringContaining("Cannot update a component")
    );
  });

  it("asks for acceptance when there is a terms page", () => {
    render(<Views pages={[termsPage]} />);
    expect(screen.getByRole("checkbox")).toBeInTheDocument();
    expect(screen.queryByText("create view")).not.toBeInTheDocument();
  });
});
