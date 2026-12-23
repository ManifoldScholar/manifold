import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { FormContext } from "contexts";
import Modal from "./Modal";
import IframeForm from "./IframeForm";
import ImageForm from "./ImageForm";
import LinkForm from "./LinkForm";

// jsdom has no modal dialogs
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function close() {
    this.open = false;
  };
});

// The buttons that open these dialogs read the fields through the refs
describe.each([
  ["iframe", IframeForm, "titleRef", "Iframe Url", "Title"],
  ["image", ImageForm, "altRef", "Image Url", "Alt Text"],
  ["link", LinkForm, "textRef", "Url", "Text"]
])("inserting: %s", (_name, Fields, otherRefName, urlLabel, otherLabel) => {
  it("takes what's typed, and leaves the form around the editor alone", async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();
    const urlRef = createRef();
    const otherRef = createRef();

    render(
      <FormContext.Provider
        value={{ dirtyModel: {}, sourceModel: {}, actions: { setValue } }}
      >
        <Modal
          heading="Insert"
          icon="link24"
          resolveLabel="Add"
          onSubmit={() => {}}
          onClose={() => {}}
          form={<Fields urlRef={urlRef} {...{ [otherRefName]: otherRef }} />}
        />
      </FormContext.Provider>
    );

    await user.type(
      screen.getByLabelText(urlLabel, { exact: false }),
      "https://a.test/"
    );
    await user.type(
      screen.getByLabelText(otherLabel, { exact: false }),
      "Words"
    );

    expect(urlRef.current.value).toBe("https://a.test/");
    expect(otherRef.current.value).toBe("Words");
    expect(setValue).not.toHaveBeenCalled();
  });
});
