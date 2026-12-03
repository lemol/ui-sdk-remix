import { afterAll, describe, expect, test } from "bun:test"
import { closeHarness, withPage } from "./harness.tsx"

afterAll(closeHarness)

const fixtureLog = (page: import("playwright").Page) => page.evaluate(() => globalThis.fixtureLog)

describe("forms in the browser", () => {
  test("a Field links its label, control, description and error", async () => {
    await withPage(async (page, errors) => {
      const email = page.getByLabel("Email")
      expect(await email.getAttribute("data-slot")).toBe("input")
      const describedBy = (await email.getAttribute("aria-describedby"))!.split(" ")
      const description = page.locator('[data-slot="field-description"]')
      expect(describedBy).toContain((await description.getAttribute("id"))!)
      expect(await page.locator('[data-slot="field-error"]').count()).toBe(0)

      await page.getByRole("button", { name: "Submit" }).click()
      const error = page.locator('[data-slot="field-error"]')
      expect(await error.textContent()).toBe("Enter an email.")
      expect(await email.getAttribute("aria-invalid")).toBe("true")
      expect((await email.getAttribute("aria-describedby"))!.split(" ")).toContain((await error.getAttribute("id"))!)

      await email.fill("ada@example.com")
      await page.locator('[data-slot="field-error"]').waitFor({ state: "detached", timeout: 2000 })
      expect(await email.getAttribute("aria-invalid")).toBeNull()
      await page.getByRole("button", { name: "Submit" }).click()
      expect(await fixtureLog(page)).toContain("submit:email=ada%40example.com&bio=Hello")
      expect(errors).toEqual([])
    }, "/fixtures/forms")
  })

  test("a controlled Input follows its value", async () => {
    await withPage(async (page, errors) => {
      const input = page.getByLabel("Name", { exact: true })
      await input.fill("Grace")
      expect(await page.locator('[data-testid="controlled-input"] output').textContent()).toBe("Grace")
      expect(await input.inputValue()).toBe("Grace")
      expect(errors).toEqual([])
    }, "/fixtures/forms")
  })

  test("a label follows the control's own id, and InputClear clears its input", async () => {
    await withPage(async (page, errors) => {
      const nickname = page.getByLabel("Nickname")
      expect(await nickname.getAttribute("id")).toBe("nickname")
      expect(await page.locator('[data-testid="own-id"] [data-slot="field-label"]').getAttribute("for")).toBe("nickname")

      const search = page.getByLabel("Search", { exact: true })
      const clear = page.getByRole("button", { name: "Clear search" })
      await clear.click()
      expect(await search.inputValue()).toBe("")
      await clear.waitFor({ state: "detached" })
      expect(errors).toEqual([])
    }, "/fixtures/forms")
  })
})
