import { afterAll, describe, expect, test } from "bun:test"
import type { Page } from "playwright"
import { closeHarness, withPage } from "./harness.tsx"

afterAll(closeHarness)

const path = "/fixtures/lists"
const fixtureLog = (page: Page) => page.evaluate(() => globalThis.fixtureLog)
const text = async (page: Page, selector: string) => (await page.locator(selector).textContent())?.trim()

describe("Select", () => {
  test("opens, moves with the keyboard and typeahead, and selects", async () => {
    await withPage(async (page, errors) => {
      const selects = page.locator('[data-testid="selects"]')
      const trigger = page.locator('[data-testid="color-trigger"]')
      expect(await trigger.textContent()).toBe("Green")
      expect(await trigger.getAttribute("aria-labelledby")).toContain(
        (await page.getByText("Color").getAttribute("id"))!,
      )
      await trigger.click()
      const content = page.locator('[data-testid="color-content"]')
      await content.waitFor()
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      const listbox = selects.getByRole("listbox")
      expect(await listbox.count()).toBe(1)
      expect(await selects.getByRole("group").count()).toBe(2)
      const green = selects.getByRole("option", { name: "Green" })
      expect(await green.getAttribute("aria-selected")).toBe("true")
      // The list takes the focus once it's open.
      await page.waitForFunction(() => document.activeElement?.closest('[data-slot="select-content"]'))

      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await content.waitFor({ state: "hidden" })
      expect(await trigger.textContent()).toBe("Blue")

      await trigger.focus()
      await page.keyboard.press("ArrowDown")
      await content.waitFor()
      await page.keyboard.type("or")
      expect(await selects.getByRole("option", { name: "Orange" }).getAttribute("data-highlighted")).toBe("")
      await page.keyboard.press("Enter")
      expect(await trigger.textContent()).toBe("Orange")
      expect(errors).toEqual([])
    }, path)
  })

  test("selects several, renders items from data, and submits with its form", async () => {
    await withPage(async (page, errors) => {
      const selects = page.locator('[data-testid="selects"]')
      const trigger = page.locator('[data-testid="tags-trigger"]')
      expect(await trigger.textContent()).toBe("a")
      await trigger.click()
      await selects.getByRole("option", { name: "c" }).click()
      expect(await selects.getByRole("listbox").getAttribute("aria-multiselectable")).toBe("true")
      await page.keyboard.press("Escape")
      expect(await trigger.textContent()).toContain("c")

      await selects.getByRole("button", { name: "Submit selects" }).click()
      expect(await fixtureLog(page)).toContain("select-submit:color=green&tags=a&tags=c")
      expect(errors).toEqual([])
    }, path)
  })

  test("a controlled Select follows its value", async () => {
    await withPage(async (page, errors) => {
      const selects = page.locator('[data-testid="selects"]')
      const trigger = page.locator('[data-testid="fruit-trigger"]')
      expect(await trigger.textContent()).toBe("Apple")
      await trigger.click()
      await selects.getByRole("option", { name: "Pear" }).click()
      expect(await text(page, '[data-testid="fruit"]')).toBe("pear")
      expect(await trigger.textContent()).toBe("Pear")
      await page.locator('[data-testid="fruit-reset"]').click()
      expect(await trigger.textContent()).toBe("Pear")
      expect(errors).toEqual([])
    }, path)
  })
})

describe("Combobox", () => {
  test("filters as you type, highlights matches, selects, and shows its empty state", async () => {
    await withPage(async (page, errors) => {
      const input = page.locator('[data-testid="fruit-input"]')
      expect(await input.getAttribute("aria-labelledby") ?? (await input.getAttribute("id"))).toBeTruthy()
      await input.click()
      await input.pressSequentially("ap")
      const content = page.locator('[data-testid="fruit-content"]')
      await content.waitFor()
      expect(await content.getByRole("option").allTextContents()).toEqual(["Apple", "Apricot"])
      expect(await content.locator("mark").first().textContent()).toBe("Ap")
      expect(await input.getAttribute("aria-expanded")).toBe("true")

      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      expect(await input.inputValue()).toBe("Apple")
      await page.locator('[data-testid="fruit-content"]').waitFor({ state: "hidden" })

      await input.fill("zz")
      await page.getByText("No fruit").waitFor()
      expect(await content.getByRole("option").count()).toBe(0)
      expect(errors).toEqual([])
    }, path)
  })

  test("keeps every keystroke of fast typing, and selecting writes the label", async () => {
    await withPage(async (page, errors) => {
      const input = page.locator('[data-testid="fruit-input"]')
      await input.click()
      // No delay between keys: a field Remix controlled would drop some of them.
      await page.keyboard.type("apricot", { delay: 0 })
      expect(await input.inputValue()).toBe("apricot")
      await page.keyboard.press("Backspace")
      await page.keyboard.type("t", { delay: 0 })
      expect(await input.inputValue()).toBe("apricot")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      expect(await input.inputValue()).toBe("Apricot")
      await page.keyboard.press("ControlOrMeta+a")
      await page.keyboard.type("ch", { delay: 0 })
      expect(await input.inputValue()).toBe("ch")
      expect(errors).toEqual([])
    }, path)
  })

  test("selects several as chips, removes them, and submits", async () => {
    await withPage(async (page, errors) => {
      const chips = page.locator('[data-testid="town-chips"]')
      expect(await chips.textContent()).toContain("Lisbon")
      const input = page.locator('[data-testid="towns-input"]')
      await input.click()
      await input.pressSequentially("lu")
      await page.getByRole("option", { name: "Luanda" }).waitFor()
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      expect(await text(page, '[data-testid="towns"]')).toBe("lisbon,luanda")
      await page.keyboard.press("Escape")

      await page.getByRole("button", { name: "Remove Lisbon" }).click()
      expect(await text(page, '[data-testid="towns"]')).toBe("luanda")
      expect(await chips.textContent()).not.toContain("Lisbon")

      await page.locator('[data-testid="fruit-input"]').click()
      await page.getByRole("option", { name: "Cherry" }).click()
      await page.getByRole("button", { name: "Submit comboboxes" }).click()
      expect(await fixtureLog(page)).toContain("combobox-submit:fruit=cherry&towns=luanda")
      expect(errors).toEqual([])
    }, path)
  })
})

describe("Autocomplete", () => {
  test("suggests from items as you type and completes the input", async () => {
    await withPage(async (page, errors) => {
      const input = page.locator('[data-testid="library-input"]')
      await input.click()
      await input.pressSequentially("re")
      const content = page.locator('[data-testid="library-content"]')
      await content.waitFor()
      expect(await content.getByRole("option").allTextContents()).toEqual(["react", "remix", "redux"])
      await input.pressSequentially("m")
      expect(await content.getByRole("option").allTextContents()).toEqual(["remix"])
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      expect(await input.inputValue()).toBe("remix")

      await input.fill("zzz")
      await page.getByText("Nothing").waitFor()
      expect(errors).toEqual([])
    }, path)
  })
})

describe("Listbox", () => {
  test("selects with the pointer and keyboard and submits its values", async () => {
    await withPage(async (page, errors) => {
      const size = page.getByRole("listbox", { name: "Size" })
      expect(await size.getByRole("option", { name: "Medium" }).getAttribute("aria-selected")).toBe("true")
      expect(await size.getByRole("group").getAttribute("aria-labelledby")).toBeTruthy()
      await size.getByRole("option", { name: "Medium" }).focus()
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press(" ")
      expect(await size.getByRole("option", { name: "Large" }).getAttribute("aria-selected")).toBe("true")
      expect(await size.getByRole("option", { name: "Medium" }).getAttribute("aria-selected")).toBe("false")

      const toppings = page.getByRole("listbox", { name: "Toppings" })
      expect(await toppings.getAttribute("aria-multiselectable")).toBe("true")
      await toppings.getByRole("option", { name: "cheese" }).click()
      await toppings.getByRole("option", { name: "basil" }).click()
      await page.getByRole("button", { name: "Submit listboxes" }).click()
      expect(await fixtureLog(page)).toContain("listbox-submit:size=l&toppings=cheese&toppings=basil")
      expect(errors).toEqual([])
    }, path)
  })
})

describe("Command", () => {
  test("filters, runs actions, opens pages and shows its empty state", async () => {
    await withPage(async (page, errors) => {
      const commands = page.locator('[data-testid="commands"] [aria-label="Commands"]')
      const input = page.locator('[data-testid="command-input"]')
      expect(await commands.getByRole("option").count()).toBe(3)
      expect(await commands.locator('[data-slot="command-shortcut"]').textContent()).toMatch(/N/)

      await input.click()
      await input.pressSequentially("file")
      expect(await commands.getByRole("option").allTextContents()).toEqual([
        expect.stringContaining("New file"),
        "Open file",
      ])
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      expect(await fixtureLog(page)).toContain("command:open-file")

      await input.fill("")
      await commands.getByRole("option", { name: "Change theme…" }).click()
      await commands.getByRole("option", { name: "Dark" }).waitFor()
      expect(await commands.getByRole("option").allTextContents()).toEqual(["Dark", "Light"])

      await input.fill("zzz")
      await commands.getByText("No results").waitFor()

      const data = page.locator('[aria-label="Data commands"]')
      expect(await data.getByRole("option").allTextContents()).toEqual(["copy", "paste", "cut"])
      await page.locator('[data-testid="data-command-input"]').fill("pa")
      expect(await data.getByRole("option").allTextContents()).toEqual(["paste"])
      expect(errors).toEqual([])
    }, path)
  })
})

describe("Tree", () => {
  test("expands and collapses with the keyboard and runs actions", async () => {
    await withPage(async (page, errors) => {
      const files = page.getByRole("tree", { name: "Files" })
      const src = files.getByRole("treeitem", { name: "src" })
      expect(await src.getAttribute("aria-expanded")).toBe("false")
      expect(await files.getByText("index.ts").count()).toBe(0)

      await src.focus()
      await page.keyboard.press("ArrowRight")
      expect(await src.getAttribute("aria-expanded")).toBe("true")
      await files.getByText("index.ts").waitFor()
      await page.keyboard.press("ArrowDown")
      expect(await files.getByRole("treeitem", { name: "index.ts" }).getAttribute("tabindex")).toBe("0")
      await page.keyboard.press("Enter")
      expect(await fixtureLog(page)).toContain("tree:index")

      const lib = files.getByRole("treeitem", { name: "lib" })
      expect(await lib.getAttribute("aria-expanded")).toBe("false")
      await lib.locator('[data-slot="tree-label"]').first().click()
      await page.keyboard.press("ArrowRight")
      expect(await lib.getAttribute("aria-expanded")).toBe("true")
      expect(await lib.getAttribute("aria-level")).toBe("2")

      await src.locator('[data-slot="tree-label"]').first().click()
      await page.keyboard.press("ArrowLeft")
      expect(await src.getAttribute("aria-expanded")).toBe("false")

      const data = page.getByRole("tree", { name: "Data tree" })
      expect(await data.getByRole("treeitem", { name: "guide.md" }).count()).toBe(1)
      expect(errors).toEqual([])
    }, path)
  })
})
