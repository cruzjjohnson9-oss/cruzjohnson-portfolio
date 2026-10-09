import { defineConfig } from "@playwright/test";
import { BASE_URL, TEST_PASSWORD, TEST_SECRET } from "./tests/e2e/helpers";

// End-to-end checks (docs/BUILD-SPEC.md section 16), Chromium only. Run
// npm run build first: the server under test is next start. The sandbox
// ships its own Chromium; executablePath points at it.

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: 0,
  workers: 4,
  reporter: [["list"]],
  use: {
    baseURL: BASE_URL,
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH ?? "/opt/pw-browsers/chromium",
    },
  },
  webServer: {
    command: "npm run start -- --port 3105 --hostname 127.0.0.1",
    url: `${BASE_URL}/enter`,
    reuseExistingServer: true,
    timeout: 60_000,
    env: {
      SITE_PASSWORD: TEST_PASSWORD,
      GATE_SECRET: TEST_SECRET,
    },
  },
});
