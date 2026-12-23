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

/**
 * Waits for an admin page that opens on its analytics. They add their dates to
 * the address after loading, which cancels a click on a link made before that.
 */
export const waitForAnalytics = page => page.waitForURL(/\/analytics\?start=/);

/** Opens a project's admin page. */
export async function openProject(page, title) {
  await page.goto("/backend/projects/all");
  await page
    .getByRole("main")
    .getByRole("link", { name: new RegExp(title) })
    .first()
    .click();
  await waitForAnalytics(page);
}

export { expect };
