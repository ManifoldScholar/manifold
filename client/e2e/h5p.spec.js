import {
  expect,
  logIn,
  openProject,
  test,
  waitForAnalytics
} from "./fixtures.js";

const PACKAGE = "../h5p/test/fixtures/greetingcard.h5p";

// The first test installs the content type that the others use
test.describe.configure({ mode: "serial" });

/** H5P's editor, which is a frame inside the service's frame. */
const editorIn = page =>
  page.frameLocator('[title="H5P activity editor"]').frameLocator("iframe");

/** Leaves out the closed zoom dialog's copy of the frame. */
const frameCalled = (page, title) =>
  page
    .getByTitle(title, { exact: true })
    .filter({ visible: true })
    .contentFrame();

/** The activity in the frame called `title`, or on the page itself. */
const cardIn = frame => frame.frameLocator("iframe").locator(".h5p-content");

/** The frame is as tall as the activity in it. */
const expectToFit = frame =>
  expect
    .poll(async () => {
      const { height } = await frame.owner().boundingBox();
      const content = await frame
        .locator("body")
        .evaluate(body => body.getBoundingClientRect().height);
      return content > 30 && Math.abs(height - content) < 2;
    })
    .toBe(true);

async function addActivity(page, project, title) {
  await openProject(page, project);
  await page.getByRole("link", { name: "Resources" }).first().click();
  await page.getByRole("link", { name: "Add New Resource" }).click();
  await page.getByRole("radio", { name: "Interactive" }).check({ force: true });
  await page.getByRole("radio", { name: "H5P activity" }).check();
  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByRole("button", { name: "Save and Continue" }).click();
  await page.waitForURL(/backend\/projects\/resource\/[0-9a-f-]{36}/);
}

async function chooseGreetingCard(page) {
  await editorIn(page)
    .getByRole("button", { name: /^Greeting Card/ })
    .first()
    .click();
}

/** H5P only records a text field when it loses focus. */
async function writeGreeting(page, text) {
  const h5p = editorIn(page);
  const title = h5p.getByRole("textbox", { name: /^Title/ });
  if (!(await title.inputValue())) await title.fill("A card");
  await h5p.getByRole("textbox", { name: /^Greeting text/ }).fill(text);
  await h5p.getByRole("textbox", { name: /^Greeting text/ }).blur();
}

async function save(page) {
  await page.getByRole("button", { name: "Save Resource" }).click();
  await expect(page.getByText("Success!", { exact: true })).toBeVisible();
}

const newVisitor = async browser => (await browser.newContext()).newPage();

test("an administrator can upload an activity, place it in a text and share it", async ({
  browser,
  page
}) => {
  const title = `Uploaded card ${Date.now()}`;
  await logIn(page, "admin");
  await addActivity(page, "Moby-Dick", title);

  const h5p = editorIn(page);
  await h5p.getByRole("link", { name: "Upload" }).click();
  await h5p.locator("input[type=file]").first().setInputFiles(PACKAGE);
  await h5p.getByRole("button", { name: "Use", exact: true }).click();
  await expect(
    h5p.getByRole("textbox", { name: /^Greeting text/ })
  ).toHaveValue("Hello world!");
  await save(page);

  const link = await page.getByRole("textbox", { name: "Link" }).inputValue();
  const visitor = await newVisitor(browser);
  await visitor.goto(link);
  await expect(cardIn(visitor)).toContainText("Hello world!");

  // Place it as an editor would place a frame from any other site
  await openProject(page, "Moby-Dick");
  await page.getByRole("link", { name: "Texts" }).first().click();
  await page
    .getByRole("link", { name: /The Whale/ })
    .first()
    .click();
  await waitForAnalytics(page);
  await page.getByRole("link", { name: "Sections" }).first().click();
  await page.getByRole("link", { name: "Edit", exact: true }).last().click();
  await page.waitForURL(/\/edit$/);
  const sectionId = page.url().split("/").at(-2);
  await page.getByText("Upon entering the inn.").click();
  await page.getByRole("button", { name: "Insert Iframe" }).click();
  await page.getByLabel("Iframe Url").fill(link);
  await page.getByRole("dialog").getByLabel("Title").fill(title);
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Save and close" }).click();
  await page.waitForURL(/\/sections$/);

  await visitor.goto(`/read/the-whale/section/${sectionId}`);
  const frame = frameCalled(visitor, title);
  await expect(cardIn(frame)).toContainText("Hello world!");
  await expectToFit(frame);

  // From the browser's cache, the activity can load before Manifold is ready
  await visitor.reload();
  await expectToFit(frame);
});

test("an editor can create and change an activity, and is warned before losing changes", async ({
  browser,
  page
}) => {
  const title = `Created card ${Date.now()}`;
  await logIn(page, "editor");
  await addActivity(page, "Moby-Dick", title);
  await chooseGreetingCard(page);
  await writeGreeting(page, "Thar she blows!");
  await save(page);

  const link = await page.getByRole("textbox", { name: "Link" }).inputValue();
  const visitor = await newVisitor(browser);
  await visitor.goto(link);
  await expect(cardIn(visitor)).toContainText("Thar she blows!");

  await page.reload();
  await writeGreeting(page, "A white whale!");
  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(
    page.getByText("Do you want to leave without saving your changes?")
  ).toBeVisible();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await save(page);
  await visitor.reload();
  await expect(cardIn(visitor)).toContainText("A white whale!");
});

test("a draft project's activity is private, except to its editors", async ({
  browser,
  page
}) => {
  const title = `Draft card ${Date.now()}`;
  await logIn(page, "editor");
  await addActivity(page, "Omoo", title);
  await chooseGreetingCard(page);
  await writeGreeting(page, "Not ready yet");
  await save(page);

  const link = await page.getByRole("textbox", { name: "Link" }).inputValue();
  expect(link).not.toContain("?");
  const visitor = await newVisitor(browser);
  await visitor.goto(link);
  await expect(
    visitor.getByText("This activity isn't available.")
  ).toBeVisible();

  await page.goto("/projects/omoo/resources");
  await page
    .getByRole("link", { name: new RegExp(title) })
    .first()
    .click();
  const frame = frameCalled(page, title);
  await expect(cardIn(frame)).toContainText("Not ready yet");
  await expectToFit(frame);
});
