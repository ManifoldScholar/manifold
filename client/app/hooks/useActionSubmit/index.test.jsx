import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useLoaderData } from "react-router";
import { describe, expect, it } from "vitest";
import useActionSubmit from ".";

// A page whose loader counts its runs and whose action records each write
function setup(actionImpl) {
  const writes = [];
  let loads = 0;

  function Page() {
    const { loads: shown } = useLoaderData();
    const { submit } = useActionSubmit();
    const [outcome, setOutcome] = useState("");
    const run = (intent, payload) =>
      submit(intent, payload).then(
        data => setOutcome(`ok ${JSON.stringify(data)}`),
        error => setOutcome(`failed ${error.message} ${error.status}`)
      );
    return (
      <>
        <p>loads {shown}</p>
        <p>{outcome}</p>
        <button onClick={() => run("rename", { title: "Moby" })}>Rename</button>
        <button onClick={() => run("fail")}>Fail</button>
        <button
          onClick={() => {
            run("toggle", { n: 1 });
            run("toggle", { n: 2 });
            run("toggle", { n: 3 });
          }}
        >
          Toggle thrice
        </button>
      </>
    );
  }

  const Stub = createRoutesStub([
    {
      path: "/",
      Component: Page,
      loader: () => ({ loads: ++loads }),
      action: async ({ request }) => {
        const body = await request.json();
        writes.push(body);
        return actionImpl(body);
      }
    },
    { path: "/elsewhere", Component: () => <p>Elsewhere</p> }
  ]);

  render(<Stub />);
  return { writes, user: userEvent.setup() };
}

describe("useActionSubmit", () => {
  it("posts the intent and data, then resolves after the page reloads", async () => {
    const { writes, user } = setup(() => ({ success: true, result: 1 }));
    await screen.findByText("loads 1");

    await user.click(screen.getByRole("button", { name: "Rename" }));

    await screen.findByText('ok {"success":true,"result":1}');
    expect(screen.getByText("loads 2")).toBeInTheDocument();
    expect(writes).toEqual([{ intent: "rename", title: "Moby" }]);
  });

  it("rejects with the action's errors and status", async () => {
    const { user } = setup(() => ({
      errors: [{ detail: "Nope" }],
      status: 409
    }));
    await screen.findByText("loads 1");

    await user.click(screen.getByRole("button", { name: "Fail" }));

    await screen.findByText("failed Nope 409");
  });

  it("sends writes made in quick succession one after another", async () => {
    const { writes, user } = setup(body => ({ success: true, n: body.n }));
    await screen.findByText("loads 1");

    await user.click(screen.getByRole("button", { name: "Toggle thrice" }));

    await screen.findByText('ok {"success":true,"n":3}');
    expect(writes.map(w => w.n)).toEqual([1, 2, 3]);
  });

  it("resolves as the router follows the action's redirect", async () => {
    const { redirect } = await import("react-router");
    const { user } = setup(() => {
      throw redirect("/elsewhere");
    });
    await screen.findByText("loads 1");

    await user.click(screen.getByRole("button", { name: "Rename" }));

    await waitFor(() =>
      expect(screen.getByText("Elsewhere")).toBeInTheDocument()
    );
  });
});
