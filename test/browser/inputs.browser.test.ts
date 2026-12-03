import { afterAll, describe, expect, test } from "bun:test"
import type { Page } from "playwright"
import { closeHarness, withPage } from "./harness.tsx"

afterAll(closeHarness)

const path = "/fixtures/inputs"
const fixtureLog = (page: Page) => page.evaluate(() => globalThis.fixtureLog)
const until = async (check: () => Promise<boolean>, timeout = 2000) => {
  const end = Date.now() + timeout
  while (!(await check())) {
    if (Date.now() > end) {
      throw new Error("Timed out waiting for a condition")
    }
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
}

describe("date, time and calendar inputs in the browser", () => {
  test("DateInput and TimeInput edit segments by typing and arrow keys, and submit", async () => {
    await withPage(async (page, errors) => {
      const date = page.getByRole("group", { name: "Birthday" })
      expect(await date.getAttribute("data-slot")).toBe("date-input")
      const month = date.getByRole("spinbutton", { name: "month" })
      await month.click()
      await page.keyboard.type("03152024")
      await until(async () => (await fixtureLog(page)).includes("date:2024-03-15"))
      const day = date.getByRole("spinbutton", { name: "day" })
      expect(await day.inputValue()).toBe("15")
      await day.focus()
      await page.keyboard.press("ArrowUp")
      expect(await day.inputValue()).toBe("16")
      expect(await day.getAttribute("aria-valuenow")).toBe("16")

      const alarm = page.getByRole("group", { name: "Alarm" })
      const minute = alarm.getByRole("spinbutton", { name: "minute" })
      expect(await minute.inputValue()).toBe("30")
      await minute.focus()
      await page.keyboard.press("ArrowDown")
      expect(await minute.inputValue()).toBe("29")

      await page.getByRole("button", { name: "Submit dates" }).click()
      expect(await fixtureLog(page)).toContain("submit:birthday=2024-03-16&alarm=07%3A29")
      expect(errors).toEqual([])
    }, path)
  }, 20000)

  test("Calendar turns months and selects days by pointer and keyboard", async () => {
    await withPage(async (page, errors) => {
      const calendar = page.locator('[data-testid="calendar"]')
      const heading = calendar.locator('[data-slot="calendar-heading"]')
      expect(await heading.textContent()).toBe("March 2024")
      await calendar.getByRole("gridcell", { name: "Friday, March 15, 2024" }).click()
      await until(async () => (await fixtureLog(page)).includes('calendar:"2024-03-15"'))
      expect(
        await calendar.getByRole("gridcell", { name: "Friday, March 15, 2024" }).getAttribute("aria-selected"),
      ).toBe("true")

      await page.keyboard.press("ArrowRight")
      await page.keyboard.press("Enter")
      await until(async () => (await fixtureLog(page)).includes('calendar:"2024-03-16"'))

      await calendar.getByRole("button", { name: "Next month" }).click()
      expect(await heading.textContent()).toBe("April 2024")
      expect(await calendar.getByRole("grid").getAttribute("aria-label")).toBe("April 2024")
      expect(await calendar.getByRole("gridcell", { name: "Tuesday, April 30, 2024" }).count()).toBe(1)
      expect(errors).toEqual([])
    }, path)
  }, 20000)

  test("DatePicker opens its calendar, picks a day, closes and submits it", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="date-picker"]')
      const trigger = root.locator('[data-slot="date-picker-trigger"]')
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      await trigger.click()
      const content = root.locator('[data-slot="date-picker-content"]')
      await content.waitFor()
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      await content.getByRole("gridcell", { name: "Wednesday, March 20, 2024" }).click()
      await until(async () => (await root.locator("output").textContent()) === '"2024-03-20"')
      await until(async () => (await trigger.getAttribute("aria-expanded")) === "false")
      expect(await root.locator('[data-slot="date-picker-input"]').inputValue()).toBe("03/20/2024")
      expect(await root.locator('input[type="hidden"][name="due"]').inputValue()).toBe("2024-03-20")

      const input = root.locator('[data-slot="date-picker-input"]')
      await input.fill("04/01/2024")
      await input.press("Enter")
      await until(async () => (await root.locator("output").textContent()) === '"2024-04-01"')
      expect(errors).toEqual([])
    }, path)
  }, 20000)
})

describe("text editing inputs in the browser", () => {
  test("TokenInput inserts a mention from its TriggerMenu, renders it with renderToken and removes it", async () => {
    await withPage(async (page, errors) => {
      const editor = page.getByRole("textbox", { name: "Message" })
      await editor.click()
      await page.keyboard.type("Hi @gr")
      const listbox = page.locator('[data-testid="token-input"] [role="listbox"]')
      await listbox.waitFor()
      expect(await listbox.getByRole("option").allTextContents()).toEqual(["Grace Hopper"])
      await page.keyboard.press("Enter")
      const chip = editor.locator(".chip")
      await chip.waitFor()
      expect(await chip.getAttribute("data-slot")).toBe("token-input-token")
      expect(await chip.textContent()).toContain("Grace Hopper")
      expect(await page.locator('textarea[name="message"]').inputValue()).toContain("grace")

      await editor.locator('[data-slot="token-input-token-remove"]').click()
      await until(async () => (await editor.locator(".chip").count()) === 0)
      expect(await page.locator('textarea[name="message"]').inputValue()).not.toContain("grace")
      expect(errors).toEqual([])
    }, path)
  }, 20000)

  test("TriggerMenu on a textarea filters its items and inserts the chosen one", async () => {
    await withPage(async (page, errors) => {
      const input = page.getByLabel("Command", { exact: true }).and(page.locator("textarea"))
      await input.click()
      await page.keyboard.type("/it")
      const options = page.locator('[data-testid="commands"] [role="option"]')
      await until(async () => (await options.count()) === 1)
      expect(await options.textContent()).toBe("italic")
      await page.keyboard.press("Enter")
      await until(async () => (await input.inputValue()) === "**italic** ")
      expect(await page.locator('[data-testid="commands"] [role="listbox"]').count()).toBe(0)
      expect(errors).toEqual([])
    }, path)
  }, 20000)
})

describe("color, file and image inputs in the browser", () => {
  test("ColorPicker takes a typed color, a swatch and the keyboard, and submits it", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="color"]')
      const hex = root.getByLabel("Hex")
      await hex.fill("#00ff00")
      await hex.press("Enter")
      await until(async () => (await fixtureLog(page)).some((entry) => entry === "color:#00ff00"))
      expect(await root.locator('input[name="color"]').inputValue()).toBe("#00ff00")

      await root.locator('[data-slot="color-picker-swatch-item"]').click()
      await until(async () => (await hex.inputValue()) === "#0000ff")
      expect(await root.locator('input[name="color"]').inputValue()).toBe("#0000ff")

      const hue = root.getByRole("slider", { name: "Hue" })
      expect(await hue.getAttribute("aria-valuenow")).toBe("240")
      await hue.focus()
      await page.keyboard.press("ArrowRight")
      expect(await hue.getAttribute("aria-valuenow")).toBe("241")
      expect(errors).toEqual([])
    }, path)
  }, 20000)

  test("FileInput lists chosen files and removes them", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="files"]')
      await root.locator('input[type="file"]').setInputFiles([
        { name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("a") },
        { name: "b.txt", mimeType: "text/plain", buffer: Buffer.from("bb") },
      ])
      await until(async () => (await root.locator('[data-slot="file-input-item"]').count()) === 2)
      expect(await fixtureLog(page)).toContain("files:a.txt,b.txt")
      await root.locator('[data-slot="file-input-item-remove"]').first().click()
      await until(async () => (await root.locator('[data-slot="file-input-item"]').count()) === 1)
      expect(await fixtureLog(page)).toContain("files:b.txt")
      expect(await root.getByRole("button", { name: "Choose files" }).getAttribute("data-slot")).toBe(
        "file-input-trigger",
      )
      expect(errors).toEqual([])
    }, path)
  }, 20000)

  test("ImageCropper loads its image and rotates it", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="cropper"]')
      const rotate = root.getByRole("button", { name: "Rotate" })
      await until(async () => !(await rotate.isDisabled()))
      expect(await root.locator('[data-slot="image-cropper"]').getAttribute("aria-busy")).toBeNull()
      await rotate.click()
      await until(async () => (await fixtureLog(page)).some((entry) => entry.includes('"rotation":90')))
      expect(errors).toEqual([])
    }, path)
  }, 20000)
})
