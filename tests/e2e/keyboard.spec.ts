import { expect, test, type Page } from "@playwright/test";
import { signIn } from "./helpers";

// Keyboard (docs/BUILD-SPEC.md sections 8 and 9): the timeline is one
// tab stop; arrows move between nodes in facts order; Enter opens;
// focus lands on the panel heading; Esc closes and focus returns.

test.use({ viewport: { width: 1280, height: 800 } });

async function activeTlIdx(page: Page): Promise<string | null> {
  return page.evaluate(() => document.activeElement?.getAttribute("data-tl-idx") ?? null);
}

async function tabToTimeline(page: Page): Promise<void> {
  for (let i = 0; i < 60; i += 1) {
    if ((await activeTlIdx(page)) !== null) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("never reached a timeline node by Tab");
}

test("arrows move between nodes, Enter opens, Esc closes and returns focus", async ({
  page,
  context,
}) => {
  await signIn(context);
  await page.goto("/");
  await tabToTimeline(page);
  expect(await activeTlIdx(page)).toBe("0");

  await page.keyboard.press("ArrowRight");
  expect(await activeTlIdx(page)).toBe("1");

  await page.keyboard.press("End");
  expect(await activeTlIdx(page)).toBe("15");
  await page.keyboard.press("Home");
  expect(await activeTlIdx(page)).toBe("0");

  // Walk to core-soccer-tech (index 2) and open it.
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  const focusedId = await page.evaluate(() => document.activeElement?.id ?? "");
  expect(focusedId).toBe("node-link-core-soccer-tech");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/work\/core-soccer-tech$/);
  await expect(page.getByTestId("panel")).toBeVisible();
  await expect(page.locator("#panel-heading")).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/127\.0\.0\.1:3105\/$/);
  await expect(page.locator("#node-link-core-soccer-tech")).toBeFocused();
});

test("arrows inside the panel step between nodes with replace", async ({ page, context }) => {
  await signIn(context);
  await page.goto("/");
  await page.locator("#node-link-evolv").click();
  await expect(page.getByTestId("panel")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/\/work\/farm-prototype$/);
  // Back still closes the panel instead of stepping through nodes.
  await page.goBack();
  await expect(page).toHaveURL(/127\.0\.0\.1:3105\/$/);
});

test("a tick opens its callout and Esc closes it", async ({ page, context }) => {
  await signIn(context);
  await page.goto("/");
  const tick = page.locator('[data-tl-idx="5"]');
  await tick.click();
  await expect(tick).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".tl-callout")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tick).toHaveAttribute("aria-expanded", "false");
  await expect(tick).toBeFocused();
});
