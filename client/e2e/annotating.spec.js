import { expect, logIn, test } from "./fixtures.js";

test("a reader can annotate a text and find the annotation later", async ({
  page
}) => {
  const note = `A famous opening ${Date.now()}`;
  await logIn(page, "reader");
  await page.goto("/read/the-whale");

  // Select the paragraph
  await page.getByText("Call me Ishmael.").click({ clickCount: 3 });
  await page.getByRole("menuitem", { name: /^Annotate/ }).click();
  await page.getByRole("textbox", { name: "Annotation" }).fill(note);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const annotatedText = page.getByRole("link", { name: /Begin annotation/ });
  await expect(annotatedText).toBeVisible();

  await page.reload();
  await annotatedText.click();
  await expect(
    page.getByRole("paragraph").filter({ hasText: note })
  ).toBeVisible();

  await page.goto("/my/notes");
  await expect(
    page.getByRole("paragraph").filter({ hasText: note })
  ).toBeVisible();
});
