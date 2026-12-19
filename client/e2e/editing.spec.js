import { expect, logIn, test } from "./fixtures.js";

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
