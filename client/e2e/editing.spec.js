import { expect, logIn, openEditor, test } from "./fixtures.js";

test("an administrator can edit a project", async ({ page }) => {
  const subtitle = `or, The Whale ${Date.now()}`;
  await logIn(page, "admin");

  await page.goto("/backend/projects/all");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Moby-Dick/ })
    .first()
    .click();
  await page.getByRole("link", { name: "Properties" }).click();
  await page.getByLabel("Subtitle").fill(subtitle);
  await page.getByRole("button", { name: /^Save/ }).click();
  await expect(page.getByText("Success!", { exact: true })).toBeVisible();

  await page.goto("/projects/moby-dick");
  await expect(page.getByText(subtitle)).toBeVisible();
});

test("a reader can't reach the admin area", async ({ page }) => {
  await logIn(page, "reader");
  const response = await page.goto("/backend/projects/all");
  expect(response.status()).toBe(403);
});

test("an administrator can restore a section's text after deleting it", async ({
  page
}) => {
  await logIn(page, "admin");
  await openEditor(page, "Loomings");
  const text = page.locator("#content-editable");
  const save = page.getByRole("button", { name: "Save", exact: true });
  const saved = () =>
    page.waitForResponse(
      response => response.request().method() === "POST" && response.ok()
    );

  await expect(text).toContainText("Call me Ishmael.");
  await text.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type("Oops");
  await expect(text).not.toContainText("Ishmael");
  // The editor hands its text to the form at most every half second
  await page.waitForTimeout(600);
  await Promise.all([saved(), save.click()]);

  await page.getByRole("button", { name: "Version History" }).click();
  const dialog = page.getByRole("dialog", { name: "Version History" });
  const versions = dialog.getByRole("listitem");
  await expect(versions.first()).toContainText("Current text");
  await versions
    .filter({ hasText: "10 words" })
    .first()
    .getByRole("button", { name: "Restore" })
    .click();

  await expect(dialog).toBeHidden();
  await expect(text).toContainText("Call me Ishmael.");
  await expect(text).not.toContainText("Oops");
});

test("an administrator can title a Markdown block, which readers don't see", async ({
  browser,
  page
}) => {
  const stamp = Date.now();
  const title = `Week 1: schedule ${stamp}`;
  const body = `Read chapters 1 to 3 (${stamp})`;
  await logIn(page, "admin");
  await page.goto("/backend/projects/all");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Moby-Dick/ })
    .first()
    .click();
  await page.getByRole("link", { name: "Layout" }).click();
  await page
    .getByRole("button", { name: 'Add content block "Markdown"' })
    .click();
  await page.getByLabel("Admin title").fill(title);
  await page.getByLabel("Body").fill(body);
  await page.getByRole("button", { name: /^Save/ }).click();
  await expect(
    page.getByRole("button", {
      name: `Edit content block "Markdown: ${title}"`
    })
  ).toBeVisible();

  // Neither on the page nor in the data that comes with it
  const visitor = await (await browser.newContext()).newPage();
  const response = await visitor.goto("/projects/moby-dick");
  const html = await response.text();
  expect(html).toContain(body);
  expect(html).not.toContain(title);
  await visitor.context().close();
});
