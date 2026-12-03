import { afterAll, describe, expect, test } from "bun:test"
import type { Page } from "playwright"
import { closeHarness, withPage } from "./harness.tsx"

afterAll(closeHarness)

const path = "/fixtures/display"
const fixtureLog = (page: Page) => page.evaluate(() => globalThis.fixtureLog)

describe("display components in the browser", () => {
  test("toasts appear in their region, run their action and dismiss", async () => {
    await withPage(async (page, errors) => {
      const region = page.getByRole("region", { name: "Notes" })
      await page.locator('[data-testid="add-toast"]').click()
      const item = region.locator('[data-slot="toast"]')
      await item.waitFor()
      expect(await item.locator('[data-slot="toast-title"]').textContent()).toBe("Saved")
      expect(await item.locator('[data-slot="toast-description"]').textContent()).toBe("Your note is safe.")

      await item.getByRole("button", { name: "Undo" }).click()
      await item.waitFor({ state: "detached" })
      expect(await fixtureLog(page)).toContain("undo")

      await page.locator('[data-testid="add-toast"]').click()
      await item.waitFor()
      await item.getByRole("button", { name: "Dismiss" }).click()
      await item.waitFor({ state: "detached" })
      expect(errors).toEqual([])
    }, path)
  })

  test("OverlayHost hosts confirm() and toasts for a toaster with no region", async () => {
    await withPage(async (page, errors) => {
      await page.locator('[data-testid="ask"]').click()
      const dialog = page.getByRole("alertdialog", { name: "Delete the file?" })
      await dialog.waitFor()
      await dialog.getByRole("button", { name: "Delete" }).click()
      await dialog.waitFor({ state: "detached" })
      await page.waitForFunction(() => globalThis.fixtureLog.includes("confirm:true"))

      await page.locator('[data-testid="ask"]').click()
      await dialog.waitFor()
      await page.keyboard.press("Escape")
      await page.waitForFunction(() => globalThis.fixtureLog.includes("confirm:false"))

      await page.locator('[data-testid="shared-toast"]').click()
      const hosted = page.getByRole("region", { name: "Hosted" })
      await hosted.locator('[data-slot="toast"]').waitFor()
      expect(await hosted.locator('[data-slot="toast-title"]').textContent()).toBe("From the host")
      expect(errors).toEqual([])
    }, path)
  })

  test("Carousel moves by its buttons, indicators and keyboard", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="carousel"]')
      const previous = root.getByRole("button", { name: "Previous slide" })
      const next = root.getByRole("button", { name: "Next slide" })
      const indicator = (n: number) => root.getByRole("tab", { name: `Slide ${n}` })
      expect(await previous.getAttribute("aria-disabled")).toBe("true")
      expect(await indicator(1).getAttribute("aria-selected")).toBe("true")

      await next.click()
      await page.waitForFunction(() => globalThis.fixtureLog.includes("page:2"))
      await page.waitForFunction(
        () => document.querySelector('[aria-label="Slide 2"]')?.getAttribute("aria-selected") === "true",
      )
      expect(await previous.getAttribute("aria-disabled")).toBeNull()

      await indicator(3).click()
      await page.waitForFunction(() => globalThis.fixtureLog.includes("page:3"))
      expect(await next.getAttribute("aria-disabled")).toBe("true")

      await indicator(3).focus()
      await page.keyboard.press("ArrowLeft")
      await page.waitForFunction(
        () => document.querySelector('[aria-label="Slide 2"]')?.getAttribute("aria-selected") === "true",
      )
      expect(errors).toEqual([])
    }, path)
  })

  test("ScrollArea shows a thumb that follows the scroll position", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="scroll-area"]')
      const thumb = root.locator('[data-slot="scroll-area-thumb"]')
      await page.waitForFunction(() => {
        const el = document.querySelector('[data-testid="scroll-area"] [data-slot="scroll-area-thumb"]') as HTMLElement
        return el && getComputedStyle(el).display !== "none"
      })
      const before = await thumb.boundingBox()
      await root.locator('[data-slot="scroll-area-viewport"]').evaluate((el) => {
        el.scrollTop = 250
      })
      await page.waitForFunction(
        (top) => {
          const el = document.querySelector('[data-testid="scroll-area"] [data-slot="scroll-area-thumb"]')!
          return el.getBoundingClientRect().top > top
        },
        before!.y,
      )
      expect(errors).toEqual([])
    }, path)
  })

  test("Pagination marks the current page and moves between pages", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="pagination"]')
      expect(await root.getByRole("navigation").count()).toBe(1)
      const link = (n: number) => root.locator('[data-slot="pagination-link"]', { hasText: String(n) })
      expect(await link(1).getAttribute("aria-current")).toBe("page")

      await root.getByRole("button", { name: "Next" }).click()
      expect(await root.locator("output").textContent()).toBe("2")
      expect(await link(2).getAttribute("aria-current")).toBe("page")
      expect(await link(1).getAttribute("aria-current")).toBeNull()

      await link(5).click()
      expect(await root.locator("output").textContent()).toBe("5")
      await root.getByRole("button", { name: "Previous" }).click()
      expect(await root.locator("output").textContent()).toBe("4")
      expect(errors).toEqual([])
    }, path)
  })

  test("Waterfall renders a tree grid of rows from its items and expands them", async () => {
    await withPage(async (page, errors) => {
      const grid = page.getByRole("treegrid", { name: "Requests" })
      const rows = grid.getByRole("row")
      expect(await rows.count()).toBe(2)
      const pageRow = rows.filter({ hasText: "Page" })
      expect(await pageRow.getAttribute("aria-expanded")).toBe("false")
      expect(await pageRow.getAttribute("style")).toContain("--waterfall-size:100%")

      await pageRow.focus()
      await page.keyboard.press("ArrowRight")
      await page.waitForFunction(() => document.querySelectorAll('[aria-label="Requests"] [role="row"]').length === 3)
      expect(await grid.getByRole("row", { name: /DNS/ }).getAttribute("aria-level")).toBe("2")

      const axis = page.getByRole("treegrid", { name: "Timeline" }).locator('[data-slot="waterfall-tick"]')
      expect(await axis.count()).toBeGreaterThan(1)
      expect(errors).toEqual([])
    }, path)
  })

  test("Preferences shows a preference on its attribute and follows changes", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-slot="preferences"]')
      expect(await root.getAttribute("data-density")).toBe("comfy")
      expect(await root.locator("script").count()).toBe(0)
      expect(await page.locator('[data-testid="density-value"]').textContent()).toBe("comfy")

      await page.locator('[data-testid="compact"]').click()
      expect(await root.getAttribute("data-density")).toBe("compact")
      await page.waitForFunction(
        () => document.querySelector('[data-testid="density-value"]')?.textContent === "compact",
      )
      expect(errors).toEqual([])
    }, path)
  })
})
