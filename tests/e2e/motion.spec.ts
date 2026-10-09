import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

// Motion only on click, and nothing at all under reduced motion: every
// replay shows its end state and the control is hidden.

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("no animation runs and the replay control is hidden", async ({ page, context }) => {
    await signIn(context);
    await page.goto("/work/evolv");
    await expect(page.getByTestId("visual")).toBeVisible();
    await expect(page.locator(".replay-button")).toBeHidden();
    const running = await page.evaluate(() => document.getAnimations().length);
    expect(running).toBe(0);
  });
});

test.describe("with motion allowed", () => {
  test("nothing moves on load; replay runs only on click and ends still", async ({
    page,
    context,
  }) => {
    await signIn(context);
    await page.goto("/work/evolv");
    const onLoad = await page.evaluate(() => document.getAnimations().length);
    expect(onLoad).toBe(0);

    const button = page.locator(".replay-button").first();
    await expect(button).toBeVisible();
    await button.click();
    await expect
      .poll(async () => page.evaluate(() => document.getAnimations().length), { timeout: 3000 })
      .toBeGreaterThan(0);
    // The replay plays once to the end state and stays there.
    await expect
      .poll(
        async () =>
          page.evaluate(() =>
            document.getAnimations().filter((a) => a.playState === "running").length,
          ),
        { timeout: 15000 },
      )
      .toBe(0);
  });
});
