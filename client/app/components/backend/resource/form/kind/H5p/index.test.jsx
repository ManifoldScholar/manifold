import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useFetcher } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppContext } from "contexts";
import FormContainer from "components/global/form/Container";
import { NavigationBlockerProvider } from "components/global/router/NavigationBlockerContext";
import KindAttributes from "../../KindAttributes";

const ORIGIN = "https://h5p.test";
const h5pResource = {
  id: "abc",
  attributes: {
    kind: "interactive",
    subKind: "h5p",
    title: "Quiz",
    titlePlaintext: 'A "good" quiz',
    h5pEmbedUrl: `${ORIGIN}/embed/abc?t=secret`,
    iframeAllows: ["fullscreen"]
  }
};

function setup({ model = h5pResource, h5pUrl = ORIGIN } = {}) {
  const saved = [];
  let tokens = 0;

  function Page() {
    const fetcher = useFetcher();
    return (
      <NavigationBlockerProvider>
        <FormContainer.Form model={model} fetcher={fetcher}>
          <KindAttributes />
          <button type="submit">Save</button>
        </FormContainer.Form>
      </NavigationBlockerProvider>
    );
  }

  const Stub = createRoutesStub([
    {
      path: "/",
      Component: Page,
      action: async ({ request }) => {
        saved.push(await request.json());
        return { success: true };
      }
    },
    {
      path: "/data/resources/:id/h5p-editor",
      loader: () => {
        tokens += 1;
        return { data: { url: `${ORIGIN}/edit/abc?t=${tokens}` }, meta: null };
      }
    }
  ]);

  const settings = { attributes: { calculated: { h5pUrl } } };
  render(
    <AppContext value={{ settings, auth: null, pages: null }}>
      <Stub />
    </AppContext>
  );
  return { saved, user: userEvent.setup() };
}

async function openEditor() {
  const frame = await screen.findByTitle("H5P activity editor");
  // Let the effects run that listen for the frame's messages
  await act(async () => {});
  const post = vi
    .spyOn(frame.contentWindow, "postMessage")
    .mockImplementation(() => {});
  const send = (data, { origin = ORIGIN } = {}) =>
    act(() =>
      window.dispatchEvent(
        new MessageEvent("message", {
          data,
          origin,
          source: frame.contentWindow
        })
      )
    );
  return { frame, post, send };
}

const save = user => user.click(screen.getByRole("button", { name: "Save" }));

afterEach(() => vi.restoreAllMocks());

describe("an H5P resource's form", () => {
  it("saves the activity first, and then the resource", async () => {
    const { saved, user } = setup();
    const { frame, post, send } = await openEditor();
    send({ type: "h5p:ready" });

    await save(user);
    expect(post).toHaveBeenCalledWith({ type: "h5p:save" }, ORIGIN);
    expect(saved).toHaveLength(0);

    // Only the service can say that it's saved
    send({ type: "h5p:saved" }, { origin: "https://evil.test" });
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(saved).toHaveLength(0);

    send({ type: "h5p:saved" });
    await waitFor(() => expect(saved).toHaveLength(1));
    // The new token that comes after a save must not reload the editor
    expect(frame).toHaveAttribute("src", `${ORIGIN}/edit/abc?t=1`);
  });

  it("doesn't save the resource if the activity can't be saved", async () => {
    const { saved, user } = setup();
    const { post, send } = await openEditor();
    send({ type: "h5p:ready" });

    await save(user);
    send({ type: "h5p:error", message: "validation-error" });
    expect(await screen.findByText(/Nothing was saved/)).toBeInTheDocument();
    expect(saved).toHaveLength(0);

    // And it can be tried again
    await save(user);
    expect(post).toHaveBeenCalledTimes(2);
    send({ type: "h5p:saved" });
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(screen.queryByText(/Nothing was saved/)).toBeNull();
  });

  it("saves the resource alone while no content type is chosen", async () => {
    const { saved, user } = setup();
    const { post } = await openEditor();

    await save(user);
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(post).not.toHaveBeenCalled();
  });

  it("never offers a personal token for sharing", async () => {
    setup();
    await openEditor();

    expect(screen.getByLabelText("Link")).toHaveValue(`${ORIGIN}/embed/abc`);
    const code = screen.getByLabelText("Embed code").value;
    expect(code).not.toContain("secret");
    expect(code).toContain('title="A &quot;good&quot; quiz"');
    expect(screen.getByText(/public can't see this/)).toBeInTheDocument();
  });

  it("asks for the resource to be saved before the activity is made", () => {
    setup({ model: { attributes: { kind: "interactive", subKind: "h5p" } } });
    expect(screen.getByText(/Save this resource/)).toBeInTheDocument();
    expect(screen.queryByTitle("H5P activity editor")).toBeNull();
  });

  it("isn't offered when there's no H5P service", () => {
    setup({ model: { attributes: { kind: "interactive" } }, h5pUrl: null });
    expect(screen.queryByText("H5P activity")).toBeNull();
    expect(screen.getByLabelText(/iFrame URL/)).toBeInTheDocument();
  });
});
