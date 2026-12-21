import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import Dialog from "components/global/dialog";
import useConfirmation from ".";

function DeleteButton({ onDelete }) {
  const { confirm, confirmation } = useConfirmation();
  const ask = () =>
    confirm({
      heading: "Delete this project?",
      message: "You can't undo this.",
      callback: close => {
        onDelete();
        close();
      }
    }).catch(() => {});
  return (
    <>
      {confirmation && <Dialog.Confirm {...confirmation} />}
      <button onClick={ask}>Delete</button>
    </>
  );
}

describe("useConfirmation", () => {
  const open = async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<DeleteButton onDelete={onDelete} />, { wrapper: MemoryRouter });
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByText("Delete this project?")).toBeVisible();
    return { user, onDelete };
  };

  it("acts only once confirmed, then closes", async () => {
    const { user, onDelete } = await open();
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: /yes/i }));
    expect(onDelete).toHaveBeenCalledOnce();
    expect(screen.queryByText("Delete this project?")).not.toBeInTheDocument();
  });

  it("does nothing when declined", async () => {
    const { user, onDelete } = await open();
    await user.click(screen.getByRole("button", { name: /no/i }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.queryByText("Delete this project?")).not.toBeInTheDocument();
  });
});
