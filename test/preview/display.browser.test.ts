import { afterAll, describe, expect, test } from "bun:test"
import { closePreview, withPreviewPage } from "./harness.ts"

afterAll(closePreview)

/** Waits until `read` gives a value `accept` takes, and returns it; fails after five seconds. */
async function until<T>(read: () => Promise<T>, accept: (value: T) => boolean): Promise<T> {
  const deadline = Date.now() + 5_000
  let value = await read()
  while (!accept(value)) {
    if (Date.now() > deadline) throw new Error(`Still ${JSON.stringify(value)} after 5s`)
    await Bun.sleep(50)
    value = await read()
  }
  return value
}

/** Each display page's main demo shows its state, and answers one interaction. */
describe("display demos", () => {
  test("Avatar shows the loaded image, and the fallback for a broken one", async () => {
    await withPreviewPage("/components/avatar", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      const avatars = demo.locator("[data-slot=avatar]")
      await demo.locator('[data-slot=avatar][data-loading-status="loaded"]').first().waitFor()
      await demo.locator('[data-slot=avatar][data-loading-status="error"]').first().waitFor()
      expect(await demo.getByRole("img", { name: "Ada Lovelace" }).isVisible()).toBe(true)
      expect(await avatars.nth(1).getByText("GH").isVisible()).toBe(true)
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Carousel moves to the next slide, and an indicator selects one", async () => {
    await withPreviewPage("/components/carousel", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      const indicators = demo.locator("[data-slot=carousel-indicator]")
      expect(await indicators.first().getAttribute("data-selected")).not.toBeNull()
      await demo.getByRole("button", { name: "Next slide" }).click()
      await until(() => indicators.nth(1).getAttribute("data-selected"), (value) => value !== null)
      await indicators.nth(3).click()
      await until(() => indicators.nth(3).getAttribute("data-selected"), (value) => value !== null)
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Image Cropper loads, and moves its selection with the arrow keys", async () => {
    await withPreviewPage("/components/image-cropper", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      const selection = demo.getByRole("slider", { name: "Crop" })
      await until(() => selection.getAttribute("aria-valuetext"), Boolean)
      const before = await selection.getAttribute("aria-valuetext")
      await selection.focus()
      await page.keyboard.press("ArrowRight")
      await until(() => selection.getAttribute("aria-valuetext"), (value) => value !== before)
      await until(() => demo.locator("output").textContent(), (value) => /×/.test(value ?? ""))
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Meter reports its value and label", async () => {
    await withPreviewPage("/components/meter", async (page, errors) => {
      const meter = page.locator(".example-preview").first().getByRole("meter")
      expect(await meter.getAttribute("aria-valuenow")).toBe("87")
      expect(await meter.getAttribute("aria-valuetext")).toMatch(/87/)
      expect(await meter.getAttribute("aria-labelledby")).toBeTruthy()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Preferences set their attributes on the Preferences element, not the page", async () => {
    await withPreviewPage("/components/preferences", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      const root = demo.locator("[data-slot=preferences]")
      expect(await root.getAttribute("data-density")).toBe("comfortable")
      await demo.getByRole("button", { name: "Compact" }).click()
      await until(() => root.getAttribute("data-density"), (value) => value === "compact")
      await demo.getByRole("button", { name: "Large" }).click()
      await until(() => root.getAttribute("data-text-size"), (value) => value === "large")
      expect(await page.evaluate(() => document.documentElement.hasAttribute("data-density"))).toBe(false)
      // Saved in local storage, so a reload keeps them.
      await page.reload()
      await page.waitForSelector("html[data-hydrated]")
      expect(await root.getAttribute("data-density")).toBe("compact")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Progress uploads to 100% and completes", async () => {
    await withPreviewPage("/components/progress", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      const progress = demo.getByRole("progressbar")
      expect(await progress.getAttribute("aria-valuenow")).toBe("0")
      await demo.getByRole("button", { name: "Start upload" }).click()
      await demo.locator("[data-slot=progress][data-complete]").waitFor({ timeout: 20_000 })
      expect(await progress.getAttribute("aria-valuenow")).toBe("100")
      await demo.getByText("Uploaded report.pdf").waitFor()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Resizable resizes a panel from its handle with the keyboard", async () => {
    await withPreviewPage("/components/resizable", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      const handle = demo.getByRole("separator", { name: "Resize files" })
      const files = demo.locator("[data-slot=resizable-panel]").first()
      const before = (await files.boundingBox())!.width
      await handle.focus()
      await page.keyboard.press("ArrowRight")
      await page.keyboard.press("ArrowRight")
      await until(async () => (await files.boundingBox())!.width, (value) => value > before)
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Scroll Area scrolls its viewport, and its edge attributes follow", async () => {
    await withPreviewPage("/components/scroll-area", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      const root = demo.locator("[data-slot=scroll-area]")
      await until(() => root.getAttribute("data-overflow-y"), (value) => value !== null)
      expect(await root.getAttribute("data-at-y-start")).not.toBeNull()
      await demo.locator("[data-slot=scroll-area-viewport]").evaluate((viewport) => {
        viewport.scrollTop = viewport.scrollHeight
      })
      await until(() => root.getAttribute("data-at-y-end"), (value) => value !== null)
      expect(await root.getAttribute("data-at-y-start")).toBeNull()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Timeline marks each step's status", async () => {
    await withPreviewPage("/components/timeline", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      const items = demo.locator("[data-slot=timeline-item]")
      expect(await items.count()).toBe(4)
      expect(await items.nth(0).getAttribute("data-complete")).not.toBeNull()
      expect(await items.nth(2).getAttribute("data-current")).not.toBeNull()
      expect(await items.nth(3).getAttribute("data-upcoming")).not.toBeNull()
      expect(await items.nth(0).getAttribute("data-first")).not.toBeNull()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Waterfall expands a request with the keyboard to show its children", async () => {
    await withPreviewPage("/components/waterfall", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      const grid = demo.getByRole("treegrid", { name: "Page load" })
      await grid.getByRole("row", { name: /router\.fetch/ }).waitFor()
      expect(await grid.getByRole("row", { name: /remix\/component/ }).count()).toBe(0)
      const entry = grid.locator("[data-slot=waterfall-row]", { hasText: "entry.ts" })
      await entry.focus()
      await page.keyboard.press("ArrowRight")
      await until(() => entry.getAttribute("aria-expanded"), (value) => value === "true")
      await grid.getByRole("row", { name: /remix\/component/ }).waitFor()
      expect(errors).toEqual([])
    })
  }, 60_000)
})
