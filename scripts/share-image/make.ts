// Draw public/og.png, the picture people see when a page is shared:
// npm run share-image
import { chromium } from "@playwright/test"
import sharp from "sharp"

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto(new URL("share-image.html", import.meta.url).href)
await page.evaluate(() => document.fonts.ready)
const picture = await page.screenshot()
await browser.close()

await sharp(picture)
  .png({ palette: true, quality: 90, effort: 10 })
  .toFile("public/og.png")
