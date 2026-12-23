import { expect, logIn, openEditor, test } from "./fixtures.js";

const editor = page => page.locator("#content-editable");
const status = page => page.locator("[data-id=autosave-status]");

async function typeAtEnd(page, words) {
  await editor(page).locator("p").last().click();
  await page.keyboard.press("End");
  await page.keyboard.type(words);
}

async function save(page) {
  await page.getByRole("button", { name: "Save", exact: true }).click();
  // Once saved, there's no draft to report on
  await expect(status(page)).toHaveText("");
}

test("text typed after the network drops is restored on reconnect", async ({
  context,
  page
}) => {
  const online = ` Typed online ${Date.now()}.`;
  const offline = ` Typed offline ${Date.now()}.`;
  await logIn(page, "admin");
  const editUrl = await openEditor(page, "The Carpet-Bag");
  // Slow enough to see "Saving…"
  await page.route(/\/relationships\/draft/, async route => {
    await new Promise(resolve => {
      setTimeout(resolve, 1000);
    });
    await route.continue();
  });

  await typeAtEnd(page, online);
  await expect(status(page)).toHaveText(/^Saving/);
  await expect(status(page)).toHaveText(/^Saved as a draft/);

  await context.setOffline(true);
  await typeAtEnd(page, offline);
  await expect(status(page)).toHaveText(/kept in this browser/);

  // Saving waits for a connection, rather than losing the editor
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(status(page)).toHaveText(/^You're offline/);
  await expect(editor(page)).toContainText(offline);

  // The laptop closes, and the editor is opened again later
  await page.close();
  await context.setOffline(false);
  const reopened = await context.newPage();
  await reopened.goto(editUrl);
  await expect(editor(reopened)).toContainText(online);
  await expect(editor(reopened)).toContainText(offline);
  await expect(reopened.getByText("your unsaved text")).toBeVisible();
  await expect(status(reopened)).toHaveText(/^Saved as a draft/);

  // Readers see none of it until it's saved
  const reader = await context.newPage();
  const readUrl = editUrl
    .replace("/backend/projects/text/", "/read/")
    .replace("/sections/", "/section/")
    .replace("/edit", "");
  await reader.goto(readUrl);
  await expect(reader.getByText("my old carpet-bag")).toBeVisible();
  await expect(reader.getByText(offline.trim())).toHaveCount(0);

  await save(reopened);
  await expect(reopened.getByText("your unsaved text")).toBeHidden();
  await reader.reload();
  await expect(reader.getByText(offline.trim())).toBeVisible();

  // And there's nothing left to recover
  await reopened.reload();
  await expect(editor(reopened)).toContainText(offline);
  await expect(status(reopened)).toHaveText("");
  await expect(reopened.getByText("your unsaved text")).toBeHidden();
});

test("a reconnection sends the text without reopening the editor", async ({
  context,
  page
}) => {
  await logIn(page, "admin");
  await openEditor(page, "The Carpet-Bag");
  await context.setOffline(true);
  await typeAtEnd(page, " Never saved.");
  await expect(status(page)).toHaveText(/kept in this browser/);
  await context.setOffline(false);
  await expect(status(page)).toHaveText(/^Saved as a draft/);

  // A draft that isn't wanted can go
  await page.reload();
  await expect(editor(page)).toContainText("Never saved.");
  await page.getByRole("button", { name: "Discard it" }).click();
  await expect(editor(page)).not.toContainText("Never saved.");
  await page.getByRole("button", { name: "Version History" }).click();
  await expect(
    page.getByRole("dialog", { name: "Version History" })
  ).toContainText("Unsaved text from the editor");
});
