import { afterAll, describe, expect, test } from "bun:test"
import { closePreview, withPreviewPage } from "./harness.ts"

afterAll(closePreview)

/** Waits until a locator matches `count` elements. */
async function countOf(locator: import("playwright").Locator, count: number) {
  for (let tries = 0; tries < 50 && (await locator.count()) !== count; tries++) {
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  return locator.count()
}

/** The first example's live preview on a component's page. */
const demo = (page: import("playwright").Page) => page.locator(".example-preview").first()

describe("preview demos: lists", () => {
  test("Select: opens, and picking an item sets the value", async () => {
    await withPreviewPage("/components/select", async (page, errors) => {
      const preview = demo(page)
      await preview.locator("[data-slot=select-trigger]").click()
      await page.getByRole("option", { name: /Editor/ }).click()
      expect(await preview.locator("[data-slot=select-trigger]").textContent()).toContain("Editor")
      expect(await preview.locator("p code").textContent()).toBe("editor")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Combobox: typing filters the cities, and Enter picks the highlighted one", async () => {
    await withPreviewPage("/components/combobox", async (page, errors) => {
      const preview = demo(page)
      await preview.getByRole("combobox", { name: "Time zone" }).click()
      await page.keyboard.type("lu", { delay: 30 })
      const options = page.getByRole("option")
      expect(await countOf(options, 1)).toBe(1)
      expect(await options.first().textContent()).toContain("Luanda")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      expect(await preview.locator("p code").textContent()).toBe("africa/luanda")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Autocomplete: choosing a suggestion submits it", async () => {
    await withPreviewPage("/components/autocomplete", async (page, errors) => {
      const preview = demo(page)
      await preview.getByRole("combobox", { name: "Search packages" }).click()
      await page.keyboard.type("vit", { delay: 30 })
      await page.getByRole("option", { name: "vitest" }).click()
      expect(await preview.locator("p code").textContent()).toBe("vitest")
      expect(await preview.getByRole("combobox", { name: "Search packages" }).inputValue()).toBe("vitest")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Listbox: the arrow keys move the choice, skipping nothing but disabled plans", async () => {
    await withPreviewPage("/components/listbox", async (page, errors) => {
      const preview = demo(page)
      await preview.getByRole("option", { name: /Team/ }).click()
      expect(await preview.locator("p code").textContent()).toBe("team")
      await page.keyboard.press("ArrowUp")
      expect(await preview.locator("p code").textContent()).toBe("pro")
      expect(await preview.getByRole("option", { name: /Pro/ }).getAttribute("aria-selected")).toBe("true")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Command: filters, opens a page, and runs a command", async () => {
    await withPreviewPage("/components/command", async (page, errors) => {
      const preview = demo(page)
      await preview.locator("[data-slot=command-input]").click()
      await page.keyboard.type("theme", { delay: 30 })
      await page.keyboard.press("Enter")
      await preview.getByRole("option", { name: "Dark" }).waitFor()
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      expect(await preview.locator("p code").textContent()).toBe("theme-dark")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Tree: expands a folder and runs an item's action", async () => {
    await withPreviewPage("/components/tree", async (page, errors) => {
      const preview = demo(page)
      const actions = preview.getByRole("treeitem", { name: "actions" })
      expect(await actions.getAttribute("aria-expanded")).toBe("false")
      await actions.locator("[data-slot=tree-label]").first().click()
      expect(await actions.getAttribute("aria-expanded")).toBe("true")
      await preview.getByRole("treeitem", { name: "controller.tsx" }).click()
      expect(await preview.locator("p code").textContent()).toBe("app/actions/controller.tsx")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Token Input: @ opens the menu and inserts a mention token; Enter sends", async () => {
    await withPreviewPage("/components/token-input", async (page, errors) => {
      const preview = demo(page)
      const editor = preview.getByRole("textbox", { name: "Message" })
      await editor.click()
      await page.keyboard.press("ControlOrMeta+End")
      await page.keyboard.type(" Thanks @gra", { delay: 40 })
      await page.getByRole("option", { name: "Grace Hopper" }).click()
      expect(await countOf(editor.locator("[data-slot=token-input-token]"), 2)).toBe(2)
      await page.keyboard.press("Enter")
      expect(await preview.getByRole("list", { name: "Sent messages" }).getByRole("listitem").last().textContent()).toContain("Grace Hopper")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Pagination: Next and a page number change the page", async () => {
    await withPreviewPage("/components/pagination", async (page, errors) => {
      const preview = demo(page)
      await preview.getByRole("button", { name: /Next/ }).click()
      expect(await preview.locator("p").textContent()).toBe("Showing 51–60 of 194 results")
      await preview.getByRole("button", { name: "20" }).click()
      expect(await preview.locator("[aria-current=page]").textContent()).toBe("20")
      expect(await preview.getByRole("button", { name: /Next/ }).getAttribute("data-disabled")).toBe("")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Toolbar: one tab stop; arrow keys move between controls and toggles press", async () => {
    await withPreviewPage("/components/toolbar", async (page, errors) => {
      const preview = demo(page)
      const bold = preview.getByRole("button", { name: "Bold" })
      await bold.focus()
      await page.keyboard.press("ArrowRight")
      const italic = preview.getByRole("button", { name: "Italic" })
      expect(await italic.evaluate((el) => el === document.activeElement)).toBe(true)
      await page.keyboard.press("Enter")
      expect(await italic.getAttribute("aria-pressed")).toBe("true")
      expect(await preview.getByText("The quick brown fox").evaluate((el) => getComputedStyle(el).fontStyle)).toBe("italic")
      expect(errors).toEqual([])
    })
  }, 60_000)
})
