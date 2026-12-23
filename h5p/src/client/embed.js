import { defineElements } from "@lumieducation/h5p-webcomponents";
import { activity, post, reportHeight, request } from "./shared";

defineElements("h5p-player");

async function show() {
  let model;
  try {
    model = await request("/play");
  } catch {
    const message = document.createElement("p");
    message.textContent = "This activity isn't available.";
    document.body.append(message);
    return;
  }
  const player = document.createElement("h5p-player");
  // The order matters. It has to be attached before it renders. And it renders
  // each time the id or the callback is set, but not until there's a callback.
  document.body.append(player);
  player.addEventListener("initialized", () => post("ready", {}, "*"));
  player.setAttribute("content-id", activity);
  player.loadContentCallback = async () => model;
}

show();

// Activities can be embedded anywhere, so any page may learn the height.
reportHeight("*");
