import { expect, test } from "@playwright/test";
import { BASE_URL, signIn } from "./helpers";

// No console errors and no failed requests on any page; the home page
// transfers under about 1 MB on first load.

const PAGES = ["/", "/work/core-soccer-tech", "/work/royal-coaching-colorado", "/ledger", "/about"];

test("no console errors and no failed requests", async ({ page, context }) => {
  await signIn(context);
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("requestfailed", (request) => errors.push(`request failed: ${request.url()}`));
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} on ${response.url()}`);
  });
  for (const path of PAGES) {
    await page.goto(path, { waitUntil: "networkidle" });
  }
  expect(errors).toEqual([]);
});

test("the password page is clean too", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.goto("/enter", { waitUntil: "networkidle" });
  expect(errors).toEqual([]);
});

test("the home page transfers under about 1 MB", async ({ page, context }) => {
  await signIn(context);
  let total = 0;
  page.on("response", (response) => {
    if (!response.url().startsWith(BASE_URL)) return;
    void response
      .body()
      .then((body) => {
        total += body.length;
      })
      .catch(() => {});
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  expect(total).toBeGreaterThan(0);
  expect(total).toBeLessThan(1_050_000);
});
