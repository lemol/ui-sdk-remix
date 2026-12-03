import { afterAll, describe, expect, test } from "bun:test"
import type { Page } from "playwright"
import { closeHarness, withPage } from "./harness.tsx"

afterAll(closeHarness)

const path = "/fixtures/form-controls"
const fixtureLog = (page: Page) => page.evaluate(() => globalThis.fixtureLog)

async function submitted(page: Page): Promise<string> {
  await page.getByRole("button", { name: "Submit", exact: true }).click()
  const entries = (await fixtureLog(page)).filter((entry) => entry.startsWith("submit:"))
  return entries.at(-1)!.slice("submit:".length)
}

describe("form controls in the browser", () => {
  test("defaults submit with the form", async () => {
    await withPage(async (page, errors) => {
      const values = new URLSearchParams(await submitted(page))
      expect(values.get("tos")).toBeNull()
      expect(values.getAll("fruit")).toEqual(["apple"])
      expect(values.get("size")).toBe("m")
      expect(values.get("wifi")).toBeNull()
      expect(values.get("volume")).toBe("30")
      expect(values.get("qty")).toBe("3")
      expect(values.get("code")).toBe("")
      expect(values.get("pw")).toBe("")
      expect(values.get("stars")).toBe("2")
      expect(values.get("view")).toBe("list")
      expect(errors).toEqual([])
    }, path)
  })

  test("checkboxes, radios, switches, rating and segments change by pointer and keyboard", async () => {
    await withPage(async (page, errors) => {
      // A checkbox in a Field is named by the field's label.
      const terms = page.getByRole("checkbox", { name: "Accept terms", exact: true })
      expect(await terms.getAttribute("aria-checked")).toBe("false")
      await terms.click()
      expect(await terms.getAttribute("aria-checked")).toBe("true")

      await page.getByRole("checkbox", { name: "Banana", exact: true }).press("Space")
      expect(await page.getByRole("checkbox", { name: "Banana", exact: true }).getAttribute("aria-checked")).toBe("true")

      const medium = page.getByRole("radio", { name: "Medium", exact: true })
      await medium.focus()
      await page.keyboard.press("ArrowDown")
      expect(await page.getByRole("radio", { name: "Large", exact: true }).getAttribute("aria-checked")).toBe("true")
      expect(await medium.getAttribute("aria-checked")).toBe("false")

      const wifi = page.getByRole("switch", { name: "Wi-Fi", exact: true })
      await wifi.click()
      expect(await wifi.getAttribute("aria-checked")).toBe("true")

      const stars = page.getByRole("radio", { name: "2 stars", exact: true })
      await stars.focus()
      await page.keyboard.press("ArrowRight")
      expect(await page.getByRole("radio", { name: "3 stars", exact: true }).getAttribute("aria-checked")).toBe("true")

      await page.getByRole("radio", { name: "Grid", exact: true }).click()
      expect(await page.getByRole("radio", { name: "Grid", exact: true }).getAttribute("aria-checked")).toBe("true")

      const values = new URLSearchParams(await submitted(page))
      expect(values.get("tos")).toBe("on")
      expect(values.getAll("fruit")).toEqual(["apple", "banana"])
      expect(values.get("size")).toBe("l")
      expect(values.get("wifi")).toBe("on")
      expect(values.get("stars")).toBe("3")
      expect(values.get("view")).toBe("grid")
      expect(errors).toEqual([])
    }, path)
  })

  test("slider, number input, OTP and password take keys and typing", async () => {
    await withPage(async (page, errors) => {
      const volume = page.getByRole("slider", { name: "Volume", exact: true })
      await volume.focus()
      await page.keyboard.press("ArrowRight")
      await page.keyboard.press("ArrowRight")
      await page.locator('[data-testid="volume-value"]').filter({ hasText: "32" }).waitFor({ timeout: 2000 })
      expect(await volume.getAttribute("aria-valuetext")).toBe("32")

      // The number input's control is in a Field, named by its label.
      const quantity = page.getByLabel("Quantity", { exact: true })
      expect(await quantity.getAttribute("data-slot")).toBe("number-input-control")
      await quantity.focus()
      await page.keyboard.press("ArrowUp")
      expect(await quantity.inputValue()).toBe("4")
      await page.getByRole("button", { name: "+", exact: true }).click()
      expect(await quantity.inputValue()).toBe("5")
      await quantity.fill("8")
      await quantity.blur()

      await page.getByLabel("Code", { exact: true }).pressSequentially("1234")
      await page.locator('[data-slot="otp-input-slot"]').nth(3).filter({ hasText: "4" }).waitFor({ timeout: 2000 })

      const password = page.getByLabel("Password", { exact: true })
      await password.fill("secret")
      expect(await password.getAttribute("type")).toBe("password")
      await page.getByRole("button", { name: "Show", exact: true }).click()
      expect(await password.getAttribute("type")).toBe("text")
      expect(await password.inputValue()).toBe("secret")

      const values = new URLSearchParams(await submitted(page))
      expect(values.get("volume")).toBe("32")
      expect(values.get("qty")).toBe("8")
      expect(values.get("code")).toBe("1234")
      expect(values.get("pw")).toBe("secret")
      expect(errors).toEqual([])
    }, path)
  })

  test("controlled controls follow their values", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="controlled"]')
      const state = root.locator('[data-testid="controlled-state"]')
      expect(await state.textContent()).toBe("s false 50")

      await page.getByRole("radio", { name: "Controlled large", exact: true }).click()
      await page.getByRole("checkbox", { name: "Controlled agree", exact: true }).click()
      const volume = page.getByRole("slider", { name: "Controlled volume", exact: true })
      await volume.focus()
      await page.keyboard.press("ArrowLeft")
      await state.filter({ hasText: "l true 49" }).waitFor({ timeout: 2000 })
      expect(await page.getByRole("radio", { name: "Controlled large", exact: true }).getAttribute("aria-checked")).toBe("true")
      expect(await page.getByRole("checkbox", { name: "Controlled agree", exact: true }).getAttribute("aria-checked")).toBe("true")

      await root.locator('[data-testid="controlled-reset"]').click()
      await state.filter({ hasText: "s false 0" }).waitFor({ timeout: 2000 })
      expect(await page.getByRole("radio", { name: "Controlled small", exact: true }).getAttribute("aria-checked")).toBe("true")
      expect(await page.getByRole("checkbox", { name: "Controlled agree", exact: true }).getAttribute("aria-checked")).toBe("false")
      expect(await volume.getAttribute("aria-valuetext")).toBe("0")
      expect(errors).toEqual([])
    }, path)
  })
})
