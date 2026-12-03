import { afterAll, describe, expect, test } from "bun:test"
import { closePreview, withPreviewPage } from "./harness.ts"

afterAll(closePreview)

/** The first example on a page: its main demo. */
const demo = (page: Parameters<Parameters<typeof withPreviewPage>[1]>[0]) => page.locator(".example-preview").first()

describe("the preview's date, disclosure and button demos", () => {
  test("Calendar: picking a day shows it", async () => {
    await withPreviewPage("/components/calendar", async (page, errors) => {
      const calendar = demo(page)
      const day = calendar.locator('[data-slot="calendar-day"]:not([data-outside])', { hasText: /^15$/ })
      await day.click()
      expect(await day.getAttribute("aria-selected")).toBe("true")
      expect(await calendar.locator(".calendar-output").textContent()).toContain("15")
      await calendar.locator('[data-slot="calendar-next"]').click()
      expect(await calendar.locator('[data-slot="calendar-day"][aria-selected="true"]').count()).toBe(0)
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Date Input: arrow keys step a segment and update the value", async () => {
    await withPreviewPage("/components/date-input", async (page, errors) => {
      const input = demo(page)
      await input.getByRole("spinbutton", { name: "year" }).focus()
      await page.keyboard.press("ArrowUp")
      expect(await input.locator(".date-value code").textContent()).toBe("1991-06-15")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Time Input: typing an hour updates the value", async () => {
    await withPreviewPage("/components/time-input", async (page, errors) => {
      const input = demo(page)
      await input.getByRole("spinbutton", { name: "hour" }).focus()
      await page.keyboard.type("11")
      expect(await input.locator(".time-value code").textContent()).toBe("11:30")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Date Picker: typing a date and picking one from the calendar", async () => {
    await withPreviewPage("/components/date-picker", async (page, errors) => {
      const picker = demo(page)
      const input = picker.locator('[data-slot="date-picker-input"]')
      await input.fill("03/14/2025")
      await input.press("Enter")
      expect(await picker.locator(".picker-value code").textContent()).toBe("due=2025-03-14")

      await picker.locator('[data-slot="date-picker-trigger"]').click()
      const content = picker.locator('[data-slot="date-picker-content"]')
      await content.waitFor()
      await content.locator('[data-slot="calendar-day"][data-value="2025-03-20"]').click()
      expect(await picker.locator(".picker-value code").textContent()).toBe("due=2025-03-20")
      expect(await input.inputValue()).toBe("03/20/2025")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Tabs: a tab shows its panel", async () => {
    await withPreviewPage("/components/tabs", async (page, errors) => {
      const tabs = demo(page)
      await tabs.getByRole("tab", { name: "Activity" }).click()
      expect(await tabs.getByRole("tabpanel").textContent()).toContain("Grace opened")
      await page.keyboard.press("ArrowRight")
      expect(await tabs.getByRole("tab", { name: "Settings" }).getAttribute("aria-selected")).toBe("true")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Collapsible: the trigger shows the rest and changes its label", async () => {
    await withPreviewPage("/components/collapsible", async (page, errors) => {
      const collapsible = demo(page)
      const trigger = collapsible.locator('[data-slot="collapsible-trigger"]')
      expect(await collapsible.textContent()).not.toContain("oven-sh/bun")
      await trigger.click()
      await collapsible.getByText("oven-sh/bun").waitFor()
      expect(await trigger.textContent()).toBe("Hide")
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Button: its action keeps it pending until the Promise settles", async () => {
    await withPreviewPage("/components/button", async (page, errors) => {
      const button = demo(page).locator('[data-slot="button"]')
      await button.click()
      expect(await button.getAttribute("aria-busy")).toBe("true")
      expect(await button.textContent()).toBe("Saving…")
      await demo(page).getByText("Saved 1 time.").waitFor()
      expect(await button.getAttribute("aria-busy")).toBeNull()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Separator: renders a horizontal and vertical separators", async () => {
    await withPreviewPage("/components/separator", async (page, errors) => {
      const separators = demo(page).getByRole("separator")
      expect(await separators.count()).toBe(3)
      expect(await separators.nth(1).getAttribute("aria-orientation")).toBe("vertical")
      expect(errors).toEqual([])
    })
  }, 60_000)
})
