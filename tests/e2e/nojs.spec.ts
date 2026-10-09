import { expect, test } from "@playwright/test";
import { TEST_PASSWORD, signIn } from "./helpers";

// JavaScript off: every page renders its content, the list shows, and
// the password form signs in with a plain POST.

test.use({ javaScriptEnabled: false });

test("the password form signs in without JavaScript", async ({ page }) => {
  await page.goto("/enter");
  await page.locator("#password").fill(TEST_PASSWORD);
  await page.locator('form[action="/enter/verify"] button[type="submit"]').click();
  // Without JavaScript the hidden next field stays empty: home page.
  await expect(page).toHaveURL(/127\.0\.0\.1:3105\/$/);
  await expect(page.getByTestId("node-list")).toBeVisible();
});

test("home shows the list and hides the graphical timeline", async ({ page, context }) => {
  await signIn(context);
  await page.goto("/");
  await expect(page.getByTestId("node-list")).toBeVisible();
  await expect(page.getByTestId("timeline")).toBeHidden();
});

test("a node page renders fully, with no dead replay control", async ({ page, context }) => {
  await signIn(context);
  await page.goto("/work/drawing-from-the-well");
  await expect(page.getByTestId("article-page")).toBeVisible();
  await expect(page.getByTestId("visual")).toBeVisible();
  // The replay button appears only after hydration.
  await expect(page.locator(".replay-button")).toHaveCount(0);
});

test("the ledger renders its rows and the chart table", async ({ page, context }) => {
  await signIn(context);
  await page.goto("/ledger");
  await expect(page.getByTestId("ledger-total")).toBeVisible();
  await expect(page.getByTestId("money-chart")).toBeVisible();
  await expect(page.locator("details table")).toBeAttached();
});
