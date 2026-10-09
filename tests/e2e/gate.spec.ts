import { expect, test } from "@playwright/test";
import { TEST_PASSWORD } from "./helpers";

// The gate: without the cookie, every gated path redirects to /enter. A
// wrong password lands on /enter/retry. The right one sets an HttpOnly,
// SameSite=Lax cookie and returns to the deep link.

const GATED_PATHS = [
  "/",
  "/work/core-soccer-tech",
  "/ledger",
  "/about",
  "/images/anything.webp",
  "/no-such-path",
];

test("every gated path redirects to /enter without the cookie", async ({ request }) => {
  for (const path of GATED_PATHS) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(307);
    const location = response.headers()["location"] ?? "";
    expect(location, path).toContain("/enter?next=");
  }
});

test("a wrong password lands on /enter/retry after the fixed wait", async ({ request }) => {
  const response = await request.post("/enter/verify", {
    maxRedirects: 0,
    form: { password: "not-the-password", next: "/" },
  });
  expect(response.status()).toBe(303);
  expect(response.headers()["location"] ?? "").toContain("/enter/retry");
});

test("the right password signs in and returns to the deep link", async ({ page, context }) => {
  await page.goto("/work/evolv");
  await expect(page).toHaveURL(/\/enter\?next=/);
  await page.locator("#password").fill(TEST_PASSWORD);
  await page.locator('form[action="/enter/verify"] button[type="submit"]').click();
  await expect(page).toHaveURL(/\/work\/evolv$/);

  const cookie = (await context.cookies()).find((c) => c.name === "gate");
  expect(cookie).toBeDefined();
  expect(cookie?.httpOnly).toBe(true);
  expect(cookie?.sameSite).toBe("Lax");
  expect(cookie?.value).not.toContain(TEST_PASSWORD);

  await page.goto("/");
  await expect(page.getByTestId("node-list")).toBeVisible();
});

test("whitespace tricks in next cannot leave the site", async ({ request }) => {
  // The URL parser strips tab and newline, so "/\t/host" would resolve
  // as a protocol-relative address if the gate let it through.
  for (const next of ["/\t/evil.example", "/\n/evil.example", "//evil.example"]) {
    const response = await request.post("/enter/verify", {
      maxRedirects: 0,
      form: { password: TEST_PASSWORD, next },
    });
    expect(response.status(), JSON.stringify(next)).toBe(303);
    const location = response.headers()["location"] ?? "";
    expect(location, JSON.stringify(next)).not.toContain("evil.example");
  }
});

test("an unsafe next value falls back to the home page", async ({ page }) => {
  await page.goto("/enter");
  await page.locator("#password").fill(TEST_PASSWORD);
  await page.evaluate(() => {
    const field = document.querySelector('input[name="next"]');
    if (field instanceof HTMLInputElement) field.value = "https://example.com/elsewhere";
  });
  await page.locator('form[action="/enter/verify"] button[type="submit"]').click();
  await expect(page).toHaveURL(/localhost:3105\/$/);
});
