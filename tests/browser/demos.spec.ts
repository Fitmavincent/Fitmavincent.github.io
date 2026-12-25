import { expect, test, type Page } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.locator("html")).toHaveClass(/ready/)
})

test("Knotty Map plays a change in three steps", async ({ page }) => {
  const map = page.locator("#map")
  const say = page.locator("#knot-say")
  await expect(map).toHaveAttribute("data-step", "0")
  await expect(say).toContainText("What could it reach?")

  await page.locator("#knot-try").click()
  await expect(say).toContainText("Step 1.")
  await expect(say).toContainText("Step 3.")
  await expect(say).toContainText("2,130 functions in 403 files")

  await page.getByRole("button", { name: "2", exact: true }).click()
  await expect(map).toHaveAttribute("data-step", "2")
  await expect(say).toContainText("history and utils")
})

test("Move My App moves things over and back", async ({ page }) => {
  const button = page.locator("#move-try")
  const say = page.locator("#move-say")
  const moved = page.locator("#disks .moved")
  await expect(moved).toHaveCount(0)

  await button.click()
  await expect(moved).toHaveCount(1)
  await expect(say).toHaveText(
    "Dev caches: linked. Opens from the same path as before.",
  )
  const block = page.getByRole("button", {
    name: "Dev caches: move back to your Mac",
  })
  await block.click()
  await expect(moved).toHaveCount(0)

  for (let i = 0; i < 4; i++) await button.click()
  await expect(button).toHaveText("Put it back")
  await expect(say).toContainText("All four moved and linked.")
  await button.click()
  await expect(moved).toHaveCount(0)
  await expect(button).toContainText("Try me")
})

test("Worklog Solo counts only what is confirmed", async ({ page }) => {
  const button = page.locator("#log-try")
  const sum = page.locator("#log-sum")
  await expect(sum).toHaveText("5 h")
  await page.getByRole("button", { name: /Customer call/ }).click()
  await expect(sum).toHaveText("6 h")
  await button.click()
  await button.click()
  await expect(sum).toHaveText("8 h")
  await expect(button).toHaveText("Start over")
  await button.click()
  await expect(sum).toHaveText("5 h")
  await expect(page.locator("#day [aria-pressed=true]")).toHaveCount(0)
})

test("the demos work from the keyboard", async ({ page }) => {
  await page.locator("#log-try").focus()
  await page.keyboard.press("Enter")
  await page.keyboard.press("Space")
  await expect(page.locator("#log-sum")).toHaveText("7 h")
  await page.locator("#t-light").focus()
  await page.keyboard.press("ArrowRight")
  await expect(page.locator("#t-dark")).toBeChecked()
})

test("the theme picker changes the picture and the band", async ({ page }) => {
  const band = page.locator(".art-themes")
  for (const [name, picture, colour] of [
    ["Studio Dark", ".k-dark", "rgb(12, 14, 13)"],
    ["Night city", ".k-night", "rgb(15, 14, 28)"],
    ["Deep net", ".k-net", "rgb(15, 14, 28)"],
    ["Studio Light", ".k-light", "rgb(209, 211, 210)"],
  ] as const) {
    await page.getByRole("radio", { name }).check()
    await expect(page.locator(".shot img:visible")).toHaveCount(1)
    await expect(page.locator(picture)).toBeVisible()
    await expect(band).toHaveCSS("background-color", colour)
  }
})

const spyOnTiger = (page: Page) =>
  page.evaluate(() => {
    const calls: string[] = []
    const note =
      (name: string) =>
      (which = "") =>
        calls.push(which ? `${name} ${which}` : name)
    Object.assign(window, {
      calls,
      tiger: {
        press: note("press"),
        celebrate: note("celebrate"),
        reset: note("reset"),
        notice: note("notice"),
      },
    })
  })
const tigerCalls = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { calls: string[] }).calls.splice(0),
  )

test("the page tells the tiger what happens", async ({ page }) => {
  await page.locator("#log-try").scrollIntoViewIfNeeded()
  await spyOnTiger(page)
  const press = async (id: string) => {
    await page.locator(id).evaluate(button => (button as HTMLElement).click())
    return tigerCalls(page)
  }
  expect(await press("#knot-try")).toEqual(["notice knotty-map"])
  expect(await press("#move-try")).toEqual(["notice move-my-app"])
  expect(await press("#log-try")).toEqual(["press"])
  expect(await press("#log-try")).toEqual(["press"])
  expect(await press("#log-try")).toEqual(["press", "celebrate"])
  expect(await press("#log-try")).toEqual(["reset"])
})

test("the tiger says hello for less than five seconds", async ({ page }) => {
  const tiger = page.locator(".tiger")
  await tiger.scrollIntoViewIfNeeded()
  await expect(tiger).toHaveAttribute("style", /--spine/)
  await expect(tiger).toHaveAttribute("style", "", { timeout: 5000 })
})

test("the tiger reacts, then sits still again", async ({ page }) => {
  const tiger = page.locator(".tiger")
  const button = page.locator("#log-try")
  const still = () => expect(tiger).toHaveAttribute("style", "")
  await button.click()
  await expect(tiger).toHaveAttribute("data-mouth", "press")
  await still()
  await button.click()
  await button.click()
  await expect(tiger).toHaveAttribute("data-eyes", "happy")
  await still()
  await expect(tiger).toHaveAttribute("data-eyes", "open")
  await button.click()
  await expect(tiger).toHaveAttribute("data-mouth", "o")
  await still()
  await page.locator(".skull").click({ position: { x: 40, y: 40 } })
  await expect(tiger).toHaveAttribute("data-eyes", "happy")
  await still()
})

test("the demos survive without a tiger", async ({ page }) => {
  await page.evaluate(() => delete window.tiger)
  await page.locator("#log-try").click()
  await expect(page.locator("#log-sum")).toHaveText("6 h")
})

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } })
  test("everything jumps to its result", async ({ page }) => {
    await page.locator("#knot-try").click()
    expect(await page.locator("#map").getAttribute("data-step")).toBe("1")
    await page.locator("#move-try").click()
    expect(await page.locator("#move-say").textContent()).toContain("linked.")
    const moving = await page.evaluate(
      () =>
        document.getAnimations().filter(a => a.playState === "running").length,
    )
    expect(moving).toBe(0)
    // the tiger only changes its face
    const tiger = page.locator(".tiger")
    for (let i = 0; i < 3; i++) await page.locator("#log-try").click()
    await expect(tiger).toHaveAttribute("data-eyes", "happy")
    expect(await tiger.getAttribute("style")).toBeFalsy()
    await expect(tiger).toHaveAttribute("data-eyes", "open")
  })
})
