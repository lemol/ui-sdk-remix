import { afterAll, describe, expect, test } from "bun:test"
import { closePreview, withPreviewPage } from "./harness.ts"

afterAll(closePreview)

/** The "Remix way" demos: parts as mixins on the demo's own elements. */
describe("mixin demos", () => {
  test("Tabs reports each change, with its reason, from its event", async () => {
    await withPreviewPage("/components/tabs", async (page, errors) => {
      const demo = page.locator(".example-preview").filter({ hasText: "Last change" })
      await demo.getByRole("tab", { name: "Activity" }).click()
      await demo.getByText("Ada merged").waitFor()
      await demo.getByText("Last change: activity, by item-press from the mouse").waitFor()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Dialog's listener cancels Escape while the note has text", async () => {
    await withPreviewPage("/components/dialog", async (page, errors) => {
      await page.getByRole("button", { name: "Write a note" }).click()
      const dialog = page.getByRole("dialog", { name: "New note" })
      await dialog.waitFor()
      await dialog.getByLabel("Note").fill("Remember the milk")
      await page.keyboard.press("Escape")
      // preventDefault() on the open change kept it open.
      expect(await dialog.isVisible()).toBe(true)
      await dialog.getByRole("button", { name: "Discard" }).click()
      await dialog.waitFor({ state: "hidden" })
      // Empty, Escape closes it as usual.
      await page.getByRole("button", { name: "Write a note" }).click()
      await dialog.waitFor()
      await page.keyboard.press("Escape")
      await dialog.waitFor({ state: "hidden" })
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Collapsible's label follows its state through read(handle)", async () => {
    await withPreviewPage("/components/collapsible", async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Show the release notes" })
      await trigger.click()
      await page.getByRole("button", { name: "Hide the release notes" }).waitFor()
      await page.getByRole("listitem").filter({ hasText: "Changes as DOM events you can cancel." }).waitFor()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Select shows the chosen size in its trigger, read from the instance, and reports it", async () => {
    await withPreviewPage("/components/select", async (page, errors) => {
      const demo = page.locator(".example-preview").filter({ hasText: "Size:" })
      const trigger = demo.locator("[data-slot=select-trigger]")
      expect((await trigger.textContent())?.trim()).toBe("Medium")
      await trigger.click()
      await demo.getByRole("option", { name: "Large", exact: true }).click()
      expect((await trigger.textContent())?.trim()).toBe("Large")
      await demo.getByText("Size: l").waitFor()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Slider tells its thumbs apart by index: each keeps its own limits and value", async () => {
    await withPreviewPage("/components/slider", async (page, errors) => {
      const demo = page.locator(".example-preview").filter({ hasText: "Committed:" })
      const [low, high] = [demo.getByRole("slider").nth(0), demo.getByRole("slider").nth(1)]
      expect([await low.getAttribute("min"), await low.getAttribute("max")]).toEqual(["0", "70"])
      expect([await high.getAttribute("min"), await high.getAttribute("max")]).toEqual(["30", "100"])
      await low.focus()
      await page.keyboard.press("ArrowRight")
      await demo.getByText("Committed: 21 – 80").waitFor()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Date input tells its segment parts apart by id: each holds its own field", async () => {
    await withPreviewPage("/components/date-input", async (page, errors) => {
      const demo = page.locator(".example-section", { has: page.locator("h3", { hasText: "The Remix way" }) })
      const segment = (label: string) => demo.locator(`input[data-slot=date-input-segment][aria-label="${label}"]`)
      expect(await segment("year").inputValue()).toBe("2026")
      await segment("hour").click()
      await page.keyboard.press("ArrowUp")
      expect(await segment("hour").inputValue()).toBe("08")
      expect(await segment("minute").inputValue()).toBe("45")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Scroll area binds both scrollbars, told apart by id", async () => {
    await withPreviewPage("/components/scroll-area", async (page, errors) => {
      const demo = page.locator(".example-section", { has: page.locator("h3", { hasText: "The Remix way" }) })
      for (const orientation of ["vertical", "horizontal"]) {
        await demo.locator(`[data-slot=scroll-area-scrollbar][data-orientation=${orientation}][data-visible]`).waitFor()
      }
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Command writes each item's shortcut keys into its own element", async () => {
    await withPreviewPage("/components/command", async (page, errors) => {
      const demo = page.locator(".example-section", { has: page.locator("h3", { hasText: "The Remix way" }) })
      const keys = await demo.locator("[data-slot=command-shortcut]").allTextContents()
      expect(keys.length).toBeGreaterThan(1)
      expect(keys.every((text) => text.trim().length > 0)).toBe(true)
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Toast, all mixins: a toast leaving with its element throws nothing", async () => {
    await withPreviewPage("/components/toast", async (page, errors) => {
      const demo = page.locator(".example-section", { has: page.locator("h3", { hasText: "The Remix way" }) })
      const toasts = page.locator("[data-slot=toast]:not([hidden])")
      await demo.getByRole("button", { name: "Archive" }).first().click()
      await toasts.first().waitFor()
      await page.locator("[data-slot=toast-close]").first().click()
      await toasts.first().waitFor({ state: "detached" })
      await demo.getByRole("button", { name: "Archive" }).first().click()
      await toasts.first().waitFor()
      await page.locator("[data-slot=toast]").first().focus()
      await page.keyboard.press("Escape")
      await toasts.first().waitFor({ state: "detached" })
      await page.waitForTimeout(300)
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Menu's extension mixins: a radio group's items find it by name, and a checkbox item toggles", async () => {
    await withPreviewPage("/components/menu", async (page, errors) => {
      const demo = page.locator(".example-section", { has: page.locator("h3", { hasText: "The Remix way" }) })
      await demo.locator("[data-slot=menu-trigger]").click()
      const team = page.getByRole("menuitemradio", { name: "My team" })
      expect(await team.getAttribute("aria-checked")).toBe("true")
      await page.getByRole("menuitemradio", { name: "Only me" }).click()
      expect(await page.getByRole("menuitemradio", { name: "Only me" }).getAttribute("aria-checked")).toBe("true")
      expect(await team.getAttribute("aria-checked")).toBe("false")
      const starred = page.getByRole("menuitemcheckbox", { name: "Starred" })
      await starred.click()
      expect(await starred.getAttribute("aria-checked")).toBe("true")
      expect(errors).toEqual([])
    })
  }, 60_000)
})
