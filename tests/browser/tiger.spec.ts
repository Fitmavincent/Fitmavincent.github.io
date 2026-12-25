import { expect, test, type Page } from "@playwright/test"

const tiger = (page: Page) =>
  page.locator(".tiger").evaluate((tiger: HTMLElement) => ({
    eyes: tiger.dataset["eyes"],
    mouth: tiger.dataset["mouth"],
    moving: tiger.style.length > 0,
  }))
const shirt = (page: Page) => page.locator(".tiger").getAttribute("data-shirt")
const still = { eyes: "open", mouth: "rest", moving: false }

async function openPaused(page: Page) {
  await page.clock.install({ time: 0 })
  await page.clock.pauseAt(1000)
  await page.goto("/")
  await page.locator(".tiger").scrollIntoViewIfNeeded()
  // It says hello once the browser reports that it is in view.
  await expect(async () => {
    await page.clock.runFor(20)
    expect(await tiger(page)).toMatchObject({ moving: true })
  }).toPass()
}

// Some of the tiger's faces last a fraction of a second, which a slow machine
// can miss. So time stands still here, and only passes when a test says so.
test.describe("moves and shirts", () => {
  test.beforeEach(async ({ page }) => {
    await openPaused(page)
  })

  test("it says hello for less than five seconds", async ({ page }) => {
    await page.clock.runFor(4000)
    expect(await tiger(page)).toMatchObject({ moving: true })
    await page.clock.runFor(900)
    expect(await tiger(page)).toEqual(still)
  })

  test("it reacts, then sits still again", async ({ page }) => {
    const button = page.locator("#log-try")
    await page.clock.runFor(5000)

    await button.click()
    await page.clock.runFor(200)
    expect(await tiger(page)).toMatchObject({ mouth: "press", moving: true })
    await page.clock.runFor(1000)
    expect(await tiger(page)).toEqual(still)

    // the last two events: a press each, then a celebration
    await button.click()
    await button.click()
    await page.clock.runFor(1000)
    expect(await tiger(page)).toMatchObject({ eyes: "happy", mouth: "happy" })
    await page.clock.runFor(2000)
    expect(await tiger(page)).toEqual(still)

    // "Start over"
    await button.click()
    await page.clock.runFor(300)
    expect(await tiger(page)).toMatchObject({ mouth: "o", moving: true })
    await page.clock.runFor(1000)
    expect(await tiger(page)).toEqual(still)

    await page.locator(".skull").click({ position: { x: 40, y: 40 } })
    await page.clock.runFor(200)
    expect(await tiger(page)).toMatchObject({ eyes: "happy", mouth: "happy" })
    await page.clock.runFor(1000)
    expect(await tiger(page)).toEqual(still)
  })

  test("the paw lands on the button when it presses", async ({ page }) => {
    await page.clock.runFor(5000)
    await page.locator("#log-try").click()
    await page.clock.runFor(200)
    await expect(page.locator("#log-try")).toHaveClass(/down/)
    // follow the paw's outline: the box around a turned shape is too big
    const reach = await page.evaluate(() => {
      const paw = document.querySelector<SVGPathElement>(
        ".reach-paw > path:last-child",
      )!
      const length = paw.getTotalLength()
      const across = Array.from(
        { length: 101 },
        (_, i) =>
          paw
            .getPointAtLength((length * i) / 100)
            .matrixTransform(paw.getScreenCTM()!).x,
      )
      const button = document.querySelector("#log-try")!.getBoundingClientRect()
      return Math.max(...across) - button.left
    })
    expect(reach).toBeGreaterThan(5)
    expect(reach).toBeLessThan(20)
  })

  test("it wears the other shirt after a reload", async ({ page }) => {
    expect(await shirt(page)).toBe("tag")
    await page.reload()
    expect(await shirt(page)).toBe("braces")
    await page.reload()
    expect(await shirt(page)).toBe("tag")
  })

  test("a pat changes the shirt and remembers it", async ({ page }) => {
    await page.clock.runFor(5000)
    expect(await shirt(page)).toBe("tag")

    // Pressing the button does not change the shirt.
    await page.locator("#log-try").click()
    await page.clock.runFor(1000)
    expect(await shirt(page)).toBe("tag")

    await page.locator(".skull").click({ position: { x: 40, y: 40 } })
    await page.clock.runFor(100)
    expect(await shirt(page)).toBe("tag")
    await page.clock.runFor(200)
    expect(await shirt(page)).toBe("braces")
    await page.clock.runFor(700)
    expect(await tiger(page)).toEqual(still)
    expect(await shirt(page)).toBe("braces")

    // Next visit wears the other one from the shirt it ended in.
    await page.reload()
    expect(await shirt(page)).toBe("tag")
  })
})

test("it still works when storage is blocked", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", error => errors.push(error.message))
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Storage is blocked", "SecurityError")
      },
    })
  })
  await openPaused(page)
  await page.clock.runFor(5000)
  expect(await shirt(page)).toBe("tag")

  await page.locator(".skull").click({ position: { x: 40, y: 40 } })
  await page.clock.runFor(1000)
  expect(await shirt(page)).toBe("braces")
  expect(await tiger(page)).toEqual(still)
  expect(errors).toEqual([])
})

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } })

  test("a pat changes the shirt without moving", async ({ page }) => {
    await page.goto("/")
    expect(await shirt(page)).toBe("tag")
    await page.locator(".skull").click({ position: { x: 40, y: 40 } })
    expect(await shirt(page)).toBe("braces")
    expect(await page.locator(".tiger").getAttribute("style")).toBeFalsy()
    await page.reload()
    expect(await shirt(page)).toBe("tag")
  })
})

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("it wears the tag shirt", async ({ page }) => {
    await page.goto("/")
    expect(await shirt(page)).toBe("tag")
  })
})
