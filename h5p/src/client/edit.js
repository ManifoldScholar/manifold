import { defineElements } from "@lumieducation/h5p-webcomponents";
import {
  activity,
  manifoldOrigin,
  post,
  reportHeight,
  request
} from "./shared";

// H5P's editor script reads `window.parent.H5PEditor`. It expects to be loaded
// by a top-level page, where `parent` is the page itself, and fails when the
// real parent is Manifold, on another origin.
window.parent = window;

defineElements("h5p-editor");
const hint = document.createElement("p");
hint.setAttribute("role", "status");
document.body.append(hint);
const editor = document.createElement("h5p-editor");
// Attach it first. Configured earlier, it renders twice.
document.body.append(editor);
editor.loadContentCallback = async () => {
  const model = await request("/edit");
  // H5P's own message says that h5p.org can't be reached, which isn't the reason.
  if (model.noContentTypes)
    hint.textContent =
      "No H5P content types are installed yet. An administrator can add some by uploading an .h5p file here.";
  return model;
};
editor.saveContentCallback = (_id, body) =>
  request("", { method: "PUT", body: JSON.stringify(body) });

// Tells Manifold's form that leaving the page would lose something. H5P's own
// editor is in another frame, on this origin.
const watched = new WeakSet();
function watchForChanges() {
  for (const { contentDocument } of document.querySelectorAll("iframe")) {
    if (contentDocument && !watched.has(contentDocument)) {
      watched.add(contentDocument);
      for (const type of ["input", "change", "drop"])
        contentDocument.addEventListener(
          type,
          () => post("changed", {}, manifoldOrigin),
          true
        );
    }
  }
}
editor.addEventListener("editorloaded", () => {
  watchForChanges();
  hint.textContent = "";
  post("ready", {}, manifoldOrigin);
});
editor.setAttribute("content-id", activity);
reportHeight(manifoldOrigin);

// Manifold's form owns the Save button, and asks for a save when it's pressed.
window.addEventListener("message", async event => {
  if (event.origin !== manifoldOrigin || event.data?.type !== "h5p:save") return;
  try {
    const { metadata } = await editor.save();
    post(
      "saved",
      { title: metadata.title, library: metadata.mainLibrary },
      manifoldOrigin
    );
  } catch (error) {
    post("error", { message: String(error?.message ?? error) }, manifoldOrigin);
  }
});
