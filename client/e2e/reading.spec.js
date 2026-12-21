import { expect, test } from "./fixtures.js";

test("a visitor can find a text and read it", async ({ page }) => {
  await page.goto("/projects");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Moby-Dick/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/projects\/moby-dick$/);

  await page
    .getByRole("link", { name: /The Whale/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/read\/the-whale\/section\//);
  await expect(page.getByText("Call me Ishmael.")).toBeVisible();

  await page.getByRole("link", { name: /next/i }).first().click();
  await expect(page.getByText("into my old carpet-bag.")).toBeVisible();
});
