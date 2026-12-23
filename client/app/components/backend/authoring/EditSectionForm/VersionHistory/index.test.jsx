import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { FormContext } from "contexts";
import VersionHistory from ".";

const version = (id, attributes) => ({
  id,
  attributes: {
    kind: "saved",
    creatorName: "Ada Tester",
    createdAt: "2026-12-23T10:00:00Z",
    current: false,
    ...attributes
  }
});

async function open({ versions, dirtyModel = {}, answer = { success: true } }) {
  const restored = [];
  const onRestore = vi.fn();
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <FormContext.Provider value={{ dirtyModel }}>
          <VersionHistory
            sectionId="7"
            beforeRestore={async () => {}}
            onRestore={onRestore}
            onRestoreFailed={() => {}}
          />
        </FormContext.Provider>
      )
    },
    {
      path: "/data/sections/:sectionId/versions",
      loader: () => ({ data: versions, meta: null })
    },
    {
      path: "/actions/text-sections",
      action: async ({ request }) => {
        restored.push(await request.json());
        return answer;
      }
    }
  ]);
  render(<Stub />);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Version History" }));
  return { user, restored, onRestore, dialog: screen.getByRole("dialog") };
}

const versions = [
  version("3", { wordCount: 1, current: true }),
  version("2", { wordCount: 40, kind: "unsaved" }),
  version("1", { wordCount: 4200 })
];

describe("VersionHistory", () => {
  it("restores a version in one step, sending the editor's unsaved text", async () => {
    const { user, restored, onRestore, dialog } = await open({
      versions,
      dirtyModel: { attributes: { body: "<p>Unsaved</p>" } }
    });

    const [current, unsaved, original] =
      await within(dialog).findAllByRole("listitem");
    expect(within(current).queryByRole("button")).toBeNull();
    expect(unsaved).toHaveTextContent("Unsaved text from the editor · 40");
    expect(original).toHaveTextContent("Saved by Ada Tester · 4200 words");

    await user.click(within(original).getByRole("button"));

    await vi.waitFor(() => expect(onRestore).toHaveBeenCalledOnce());
    expect(restored).toEqual([
      {
        intent: "restoreVersion",
        id: "7",
        versionId: "1",
        unsavedBody: "<p>Unsaved</p>"
      }
    ]);
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("stays open and says why when a version can't be restored", async () => {
    const { user, onRestore, dialog } = await open({
      versions,
      answer: { errors: [{ detail: "Try again" }] }
    });

    await user.click(
      (await within(dialog).findAllByRole("button", { name: "Restore" }))[0]
    );

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Try again"
    );
    expect(onRestore).not.toHaveBeenCalled();
  });

  it("explains an empty list", async () => {
    await open({ versions: [] });
    expect(await screen.findByText(/No versions yet/)).toBeInTheDocument();
  });
});
