import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useFetcher } from "react-router";
import { describe, expect, it } from "vitest";
import useResourceLoader, { resourcePath } from ".";

function setup() {
  const requests = [];
  let count = 0;

  function Panel() {
    const [open, setOpen] = useState(false);
    const [page, setPage] = useState(1);
    const { data, meta, loaded } = useResourceLoader(
      resourcePath("/data/things", { pagination: { number: page } }),
      { enabled: open }
    );
    const write = useFetcher();
    return (
      <>
        <button onClick={() => setOpen(true)}>Open</button>
        <button onClick={() => setPage(2)}>Next</button>
        <button
          onClick={() =>
            write.submit({}, { method: "post", encType: "application/json" })
          }
        >
          Write
        </button>
        <p>{loaded ? `${data} (page ${meta.page})` : "nothing"}</p>
      </>
    );
  }

  const Stub = createRoutesStub([
    { path: "/", Component: Panel, action: () => ({ ok: true }) },
    {
      path: "/data/things",
      loader: ({ request }) => {
        const url = new URL(request.url);
        const { number } = JSON.parse(url.searchParams.get("pagination"));
        requests.push(number);
        count += 1;
        return { data: `load ${count}`, meta: { page: number } };
      }
    }
  ]);

  render(<Stub />);
  return { requests, user: userEvent.setup() };
}

describe("useResourceLoader", () => {
  it("loads nothing until enabled, then loads again when the path changes", async () => {
    const { requests, user } = setup();
    expect(screen.getByText("nothing")).toBeInTheDocument();
    expect(requests).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Open" }));
    await screen.findByText("load 1 (page 1)");

    await user.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByText("load 2 (page 2)");
    expect(requests).toEqual([1, 2]);
  });

  it("reloads after an action, like the page's loaders", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Open" }));
    await screen.findByText("load 1 (page 1)");

    await user.click(screen.getByRole("button", { name: "Write" }));

    await screen.findByText("load 2 (page 1)");
  });
});
