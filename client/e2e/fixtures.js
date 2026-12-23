import { expect, test as base } from "@playwright/test";

/** Fails any test during which the page throws an error. */
export const test = base.extend({
  page: async ({ page }, provide) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await provide(page);
    expect(errors, "uncaught errors in the page").toEqual([]);
  }
});

/** Logs in as one of the users from seed.rb. */
export async function logIn(page, name) {
  await page.goto("/login");
  await page.locator("#login-email").fill(`${name}@example.test`);
  await page.locator("#login-password").fill("password123");
  await page.getByRole("main").getByRole("button", { name: "Log In" }).click();
  await expect
    .poll(async () => (await page.context().cookies()).map(c => c.name))
    .toContain("authToken");
}

/** Opens one of The Whale's sections in the editor. Returns the editor's URL. */
export async function openEditor(page, name) {
  await page.goto("/projects/moby-dick");
  const read = await page
    .locator('a[href*="/read/"]')
    .first()
    .getAttribute("href");
  const textId = read.split("/read/")[1].split("/")[0];
  await page.goto(`/backend/projects/text/${textId}/sections`);
  await page
    .getByRole("listitem")
    .filter({ hasText: name })
    .locator('a[href$="/edit"]')
    .click();
  await expect(page.locator("#content-editable")).toBeVisible();
  return page.url();
}

export { expect };
