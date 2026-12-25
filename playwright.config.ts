import { mkdirSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { defineConfig, devices } from "@playwright/test"

const port = 4329

// Firefox won't start on a Mac where it can't make a profile folder in the
// user's Library, so give it an empty home of its own.
const firefoxEnv: Record<string, string> = {}
if (process.platform === "darwin") {
  const home = join(tmpdir(), "firefox-test-home")
  mkdirSync(join(home, "Library", "Application Support"), { recursive: true })
  mkdirSync(join(home, "Library", "Caches"), { recursive: true })
  for (const [name, value] of Object.entries(process.env))
    if (value !== undefined) firefoxEnv[name] = value
  firefoxEnv["CFFIXED_USER_HOME"] = home
}

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  workers: 4,
  forbidOnly: Boolean(process.env["CI"]),
  retries: process.env["CI"] ? 1 : 0,
  reporter: process.env["CI"] ? "github" : "list",
  // GitHub's machines can take seconds to draw the first frame in WebKit.
  expect: { timeout: process.env["CI"] ? 15_000 : 5_000 },
  use: { baseURL: `http://127.0.0.1:${port}`, trace: "retain-on-failure" },
  webServer: {
    command: `node tests/browser/serve.ts ${port}`,
    url: `http://127.0.0.1:${port}/`,
  },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "webkit", use: devices["Desktop Safari"] },
    {
      name: "firefox",
      use: {
        ...devices["Desktop Firefox"],
        ...(process.platform === "darwin" && {
          launchOptions: { env: firefoxEnv },
        }),
      },
    },
  ],
})
