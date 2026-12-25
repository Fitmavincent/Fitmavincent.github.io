import { expect, test, type Page } from "@playwright/test"

// Some of the tiger's faces last a fraction of a second, which a slow machine
// can miss. So time stands still here, and only passes when a test says so.
test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 })
  await page.clock.pauseAt(1000)
  await page.goto("/")
  await page.locator(".tiger").scrollIntoViewIfNeeded()
  // It says hello once the browser reports that it is in view.
  await expect(async () => {
    await page.clock.runFor(20)
    expect(await tiger(page)).toMatchObject({ moving: true })
  }).toPass()
})

const tiger = (page: Page) =>
  page.locator(".tiger").evaluate((tiger: HTMLElement) => ({
    eyes: tiger.dataset["eyes"],
    mouth: tiger.dataset["mouth"],
    moving: tiger.style.length > 0,
  }))
const still = { eyes: "open", mouth: "rest", moving: false }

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
