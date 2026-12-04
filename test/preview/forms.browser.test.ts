import { afterAll, describe, expect, test } from "bun:test"
import { closePreview, withPreviewPage } from "./harness.ts"

afterAll(closePreview)

const timeout = 60_000

describe("the preview's form demos", () => {
  test("Checkbox: toggles, and a group's parent checks every topping", async () => {
    await withPreviewPage("/components/checkbox", async (page, errors) => {
      const terms = page.getByRole("checkbox", { name: "Accept terms and conditions" })
      expect(await terms.getAttribute("aria-checked")).toBe("true")
      await page.locator(".example-preview").getByText("Accept terms and conditions").click()
      expect(await terms.getAttribute("aria-checked")).toBe("false")

      const parent = page.getByRole("checkbox", { name: "All toppings" })
      expect(await parent.getAttribute("aria-checked")).toBe("mixed")
      await parent.click()
      expect(await parent.getAttribute("aria-checked")).toBe("true")
      expect(await page.locator(".example-preview output").textContent()).toBe("Extra cheese, Mushrooms, Olives, Peppers")
      expect(errors).toEqual([])
    })
  }, timeout)

  test("Field: shows the matching error, then submits", async () => {
    await withPreviewPage("/components/field", async (page, errors) => {
      const email = page.getByRole("textbox", { name: "Email" })
      await page.getByRole("button", { name: "Subscribe" }).click()
      await page.locator(".example-preview").getByText("Enter your email.").waitFor()
      expect(await email.getAttribute("aria-invalid")).toBe("true")
      await email.fill("ada@example.com")
      await page.getByRole("button", { name: "Subscribe" }).click()
      await page.getByRole("status").getByText("Subscribed as ada@example.com.").waitFor()
      expect(errors).toEqual([])
    })
  }, timeout)

  test("Input: the clear button empties the input and focuses it", async () => {
    await withPreviewPage("/components/input", async (page, errors) => {
      const search = page.getByRole("searchbox", { name: "Search" })
      expect(await search.inputValue()).toBe("Remix")
      await page.getByRole("button", { name: "Clear search" }).click()
      expect(await search.inputValue()).toBe("")
      expect(await search.evaluate((el) => el === document.activeElement)).toBe(true)
      await page.keyboard.type("ui")
      expect(await search.inputValue()).toBe("ui")

      const username = page.getByRole("textbox", { name: "Username" })
      await username.fill("Ada Lovelace!")
      expect(await username.inputValue()).toBe("adalovelace")
      expect(errors).toEqual([])
    })
  }, timeout)

  test("Label: names its control, and a press reaches it", async () => {
    await withPreviewPage("/components/label", async (page, errors) => {
      const sync = page.getByRole("switch", { name: "Sync across devices" })
      expect(await sync.getAttribute("aria-checked")).toBe("true")
      await page.locator(".example-preview").getByText("Sync across devices").click()
      expect(await sync.getAttribute("aria-checked")).toBe("false")
      await page.locator(".example-preview").getByText("Display name").click()
      expect(await page.getByRole("textbox", { name: "Display name" }).evaluate((el) => el === document.activeElement)).toBe(true)
      expect(errors).toEqual([])
    })
  }, timeout)

  test("Password Input: the toggle shows the password", async () => {
    await withPreviewPage("/components/password-input", async (page, errors) => {
      const demo = page.locator(".example").first()
      const control = demo.locator('[data-slot="password-input-control"]')
      expect(await control.getAttribute("type")).toBe("password")
      const toggle = demo.getByRole("button", { name: "Show password" })
      await toggle.click()
      expect(await control.getAttribute("type")).toBe("text")
      expect(await toggle.getAttribute("aria-pressed")).toBe("true")
      expect(errors).toEqual([])
    })
  }, timeout)

  test("Radio: arrow keys check the next radio", async () => {
    await withPreviewPage("/components/radio", async (page, errors) => {
      const mentions = page.getByRole("radio", { name: "Direct messages and mentions" })
      await mentions.focus()
      await page.keyboard.press("ArrowDown")
      expect(await page.getByRole("radio", { name: "Nothing" }).getAttribute("aria-checked")).toBe("true")
      expect(await mentions.getAttribute("aria-checked")).toBe("false")
      expect(errors).toEqual([])
    })
  }, timeout)

  test("Switch: toggles, and a form submits the checked ones", async () => {
    await withPreviewPage("/components/switch", async (page, errors) => {
      const wifi = page.getByRole("switch", { name: "Wi-Fi" })
      await wifi.click()
      expect(await wifi.getAttribute("aria-checked")).toBe("false")
      expect(await page.getByRole("switch", { name: "Bluetooth" }).isDisabled()).toBe(true)

      await page.getByRole("switch", { name: "Email me product news" }).click()
      await page.getByRole("button", { name: "Save" }).click()
      expect(await page.locator(".example-preview output").textContent()).toBe("newsletter=on&digest=weekly")
      expect(errors).toEqual([])
    })
  }, timeout)

  test("Textarea: Enter sends a message from the composer", async () => {
    await withPreviewPage("/components/textarea", async (page, errors) => {
      const composer = page.getByRole("textbox", { name: "Message" })
      await composer.click()
      await page.keyboard.type("Shipping now")
      await page.keyboard.press("Enter")
      await page.getByRole("list", { name: "Messages" }).getByRole("listitem").filter({ hasText: "Shipping now" }).waitFor()
      expect(await composer.inputValue()).toBe("")
      expect(errors).toEqual([])
    })
  }, timeout)

  test("Toggle: presses, and a group keeps one alignment", async () => {
    await withPreviewPage("/components/toggle", async (page, errors) => {
      const favorite = page.getByRole("button", { name: "Favorite" })
      expect(await favorite.getAttribute("aria-pressed")).toBe("true")
      await favorite.click()
      expect(await favorite.getAttribute("aria-pressed")).toBe("false")

      await page.getByRole("button", { name: "Align center" }).click()
      expect(await page.getByRole("button", { name: "Align center" }).getAttribute("aria-pressed")).toBe("true")
      expect(await page.getByRole("button", { name: "Align left" }).getAttribute("aria-pressed")).toBe("false")
      expect(await page.locator(".example-preview").getByText("The quick brown fox jumps over the lazy dog.").evaluate((el) => getComputedStyle(el).textAlign)).toBe("center")
      expect(errors).toEqual([])
    })
  }, timeout)
})
