import { expect, test } from "@playwright/test"

const widths = [320, 360, 390, 768, 1024, 1280, 1440, 1920]
const paths = [
  "/",
  "/powershell-batch-rename/",
  "/awesome-doco/",
  "/aws-cdk-azure-pipeline/",
  "/hello-world/",
  "/404.html",
]

for (const colorScheme of ["light", "dark"] as const)
  test.describe(colorScheme, () => {
    test.use({ colorScheme })

    test("no page scrolls sideways", async ({ page }) => {
      for (const path of paths) {
        await page.goto(path)
        for (const width of widths) {
          await page.setViewportSize({ width, height: 900 })
          const wide = await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          )
          expect(wide, `${path} at ${width}`).toBeLessThanOrEqual(0)
        }
      }
    })

    test("the page wears the right colours", async ({ page }) => {
      const dark = colorScheme === "dark"
      await page.goto("/")
      await expect(page.locator("body")).toHaveCSS(
        "background-color",
        dark ? "rgb(12, 58, 41)" : "rgb(248, 184, 48)",
      )
      await expect(page.locator(dark ? "#t-dark" : "#t-light")).toBeChecked()
      await expect(page.locator(".shot img:visible")).toHaveClass(
        dark ? "k-dark" : "k-light",
      )
      await expect(page.locator(".has-night img:visible")).toHaveClass(
        dark ? "night" : "day-art",
      )
    })
  })

test("the tiger’s paw meets the Worklog button", async ({ page }) => {
  await page.goto("/")
  for (const width of [
    ...widths,
    720,
    900,
    1100,
    1200,
    1239,
    1240,
    1400,
    1760,
  ]) {
    await page.setViewportSize({ width, height: 900 })
    const at = await page.evaluate(() => {
      const box = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect()
      const [tiger, button, app] = [
        ".tiger",
        "#log-try",
        "#worklog-solo .box",
      ].map(box)
      const seat = box("#move-my-app .box")
      return { tiger: tiger!, button: button!, app: app!, seat }
    })
    if (width < 720) {
      // sitting on top of the box
      expect(at.tiger.bottom - at.app.top, `at ${width}`).toBeGreaterThan(0)
      expect(at.tiger.bottom - at.app.top, `at ${width}`).toBeLessThan(10)
    } else {
      // sitting on the box beside it, not floating above
      expect(at.tiger.bottom - at.seat.top, `at ${width}`).toBeGreaterThan(0)
      expect(at.tiger.bottom - at.seat.top, `at ${width}`).toBeLessThan(10)
      const reach = at.tiger.right - at.button.left
      expect(reach, `at ${width}`).toBeGreaterThan(6)
      expect(reach, `at ${width}`).toBeLessThan(20)
      const paw = at.tiger.top + at.tiger.height * 0.755
      expect(paw, `at ${width}`).toBeLessThan(at.button.bottom - 6)
      expect(paw, `at ${width}`).toBeGreaterThan(at.button.top)
    }
  }
})

test("pictures load, and nothing comes from another site", async ({
  page,
  baseURL,
}) => {
  const elsewhere: string[] = []
  const problems: string[] = []
  page.on("request", request => {
    const url = request.url()
    if (!url.startsWith(`${baseURL}/`) && !url.startsWith("data:"))
      elsewhere.push(url)
  })
  page.on("pageerror", error => problems.push(error.message))
  page.on("response", response => {
    if (response.status() >= 400) problems.push(response.url())
  })
  for (const path of paths) {
    await page.goto(path)
    const pictures = page.locator("img:visible")
    for (const picture of await pictures.all()) {
      await picture.scrollIntoViewIfNeeded()
      await expect
        .poll(() =>
          picture.evaluate(img => (img as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0)
    }
  }
  expect(elsewhere).toEqual([])
  expect(problems).toEqual([])
})

test("no picture is stretched until it looks blurry", async ({ browser }) => {
  // a laptop with a sharp screen: two real pixels for each one in the CSS
  const page = await browser.newPage({
    viewport: { width: 1470, height: 900 },
    deviceScaleFactor: 2,
  })
  await page.goto("/")
  // an SVG has no <picture>, and nothing to stretch
  const shown = await page
    .locator("picture img:visible")
    .evaluateAll(pictures =>
      pictures.map(img => {
        const sources = img.parentElement!.querySelector("source")!.srcset
        const widest = Math.max(
          ...[...sources.matchAll(/ (\d+)w/g)].map(([, width]) =>
            Number(width),
          ),
        )
        const needs = img.getBoundingClientRect().width * devicePixelRatio
        return { sources, times: needs / widest }
      }),
    )
  expect(shown.length).toBeGreaterThan(0)
  for (const { sources, times } of shown)
    expect(times, sources).toBeLessThan(1.5)
  await page.close()
})

test("an unknown address gets the site’s own 404 page", async ({ page }) => {
  const response = await page.goto("/no/such/page/")
  expect(response?.status()).toBe(404)
  await expect(page.locator("h1")).toBeVisible()
  await page.locator("main a[href='/']").first().click()
  await expect(page).toHaveURL("/")
})

test("/about/ lands on the about section", async ({ page }) => {
  await page.goto("/about/")
  await page.waitForURL("**/#about")
  await expect(page.locator("#about")).toBeInViewport()
})

test("the page holds still while it loads", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Only Chromium measures layout shift")
  await page.addInitScript(() => {
    Object.assign(window, { shift: 0 })
    new PerformanceObserver(list => {
      for (const entry of list.getEntries())
        (window as unknown as { shift: number }).shift += (
          entry as unknown as { value: number }
        ).value
    }).observe({ type: "layout-shift", buffered: true })
  })
  // Hold the fonts back, so the fallbacks show first. One line may wrap
  // differently; anything up to 0.1 counts as good.
  await page.route("**/*.woff2", async route => {
    await new Promise(done => setTimeout(done, 400))
    await route.continue()
  })
  for (const width of [390, 1440])
    for (const path of ["/", "/aws-cdk-azure-pipeline/"]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(200)
      const shift = await page.evaluate(
        () => (window as unknown as { shift: number }).shift,
      )
      expect(shift, `${path} at ${width}`).toBeLessThan(0.05)
    }
})

test("the copy button copies the code", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Only Chromium grants the clipboard")
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/powershell-batch-rename/")
  await page.getByRole("button", { name: "Copy" }).first().click()
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "get-childitem *.png | rename-item",
  )
})

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("everything can be read and downloaded", async ({ page }) => {
    await page.goto("/")
    await expect(page.locator(".try:visible, .steps:visible")).toHaveCount(0)
    await expect(page.locator("noscript p")).toBeVisible()
    await expect(page.locator("#knot-say")).toContainText("2,130 functions")
    await expect(page.locator("#disks .moved")).toHaveCount(1)
    await expect(page.locator("#log-sum")).toHaveText("5 h")
    await expect(page.locator(".shot img:visible")).toHaveCount(1)
    for (const app of ["Knotty Map", "Move My App", "Worklog Solo"]) {
      await expect(
        page.getByRole("link", { name: `Download ${app}` }),
      ).toBeVisible()
      await expect(
        page.getByRole("link", { name: `${app} website` }),
      ).toBeVisible()
    }
  })

  test("posts are complete", async ({ page }) => {
    await page.goto("/aws-cdk-azure-pipeline/")
    await expect(page.locator(".code pre")).toContainText("NodeTool@0")
    await expect(page.locator(".copy")).toHaveCount(0)
  })
})
