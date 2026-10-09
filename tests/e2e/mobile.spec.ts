import { expect, test, type Page } from "@playwright/test";
import { signIn } from "./helpers";

// Every page at 375 px: no wider than the viewport, 16 px gutters, and
// the plain list is the view. Reflow holds at 320 px too (WCAG).

const PAGES = [
  "/",
  "/work/core-soccer-tech",
  "/work/royal-coaching-colorado",
  "/work/origin-2022",
  "/work/session-goal-imagery",
  "/ledger",
  "/about",
  "/enter",
  "/no-such-page",
];

async function widthOf(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth);
}

test.use({ viewport: { width: 375, height: 720 } });

test("no horizontal page scroll at 375 px", async ({ page, context }) => {
  await signIn(context);
  for (const path of PAGES) {
    await page.goto(path);
    expect(await widthOf(page), path).toBeLessThanOrEqual(375);
  }
});

test("the timeline is a list on phones", async ({ page, context }) => {
  await signIn(context);
  await page.goto("/");
  await expect(page.getByTestId("node-list")).toBeVisible();
  await expect(page.getByTestId("timeline")).toBeHidden();
});

test("reflow holds at 320 px", async ({ page, context }) => {
  await signIn(context);
  await page.setViewportSize({ width: 320, height: 720 });
  for (const path of ["/", "/ledger", "/work/executive-coach-back-office"]) {
    await page.goto(path);
    expect(await widthOf(page), path).toBeLessThanOrEqual(320);
  }
});

test("back returns to the same scroll spot", async ({ page, context }) => {
  await signIn(context);
  await page.goto("/");
  const target = page.locator("#drawing-from-the-well a").first();
  await target.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(0);
  await target.click();
  await expect(page).toHaveURL(/\/work\/drawing-from-the-well/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  const after = await page.evaluate(() => window.scrollY);
  expect(Math.abs(after - before)).toBeLessThan(120);
});
