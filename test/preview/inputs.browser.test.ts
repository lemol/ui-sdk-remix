import { afterAll, describe, expect, test } from "bun:test"
import { closePreview, withPreviewPage } from "./harness.ts"

afterAll(closePreview)

/** The main demo's preview on a component's page. */
const demo = (page: Parameters<Parameters<typeof withPreviewPage>[1]>[0]) => page.locator(".example-preview").first()

describe("the preview's input demos work", () => {
  test("Slider: ArrowRight steps the volume", async () => {
    await withPreviewPage("/components/slider", async (page, errors) => {
      const preview = demo(page)
      const input = preview.locator('[data-slot="slider-thumb-input"]')
      expect(await input.getAttribute("aria-valuetext")).toBe("40")
      await input.focus()
      await page.keyboard.press("ArrowRight")
      expect(await preview.locator('[data-slot="slider-value"]').textContent()).toBe("41")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Number Input: the increment button adds a guest", async () => {
    await withPreviewPage("/components/number-input", async (page, errors) => {
      const preview = demo(page)
      const control = preview.getByRole("textbox", { name: "Guests" })
      expect(await control.inputValue()).toBe("2")
      await preview.getByRole("button", { name: "More guests" }).click()
      expect(await control.inputValue()).toBe("3")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("OTP Input: a typed code fills the slots and is verified", async () => {
    await withPreviewPage("/components/otp-input", async (page, errors) => {
      const preview = demo(page)
      await preview.getByRole("textbox", { name: "Verification code" }).focus()
      await page.keyboard.type("123456")
      expect(await preview.locator('[data-slot="otp-input-slot"]').allTextContents()).toEqual(["1", "2", "3", "4", "5", "6"])
      await preview.getByText("Verified.").waitFor()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Rating: a press on the fourth star rates it Good", async () => {
    await withPreviewPage("/components/rating", async (page, errors) => {
      const preview = demo(page)
      expect(await preview.locator(".rating-output").textContent()).toBe("Okay")
      await preview.getByRole("radio", { name: "4 stars" }).click()
      expect(await preview.locator(".rating-output").textContent()).toBe("Good")
      expect(await preview.locator('[data-slot="rating-item"][data-filled]').count()).toBe(4)
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Segmented Control: choosing Calendar selects it", async () => {
    await withPreviewPage("/components/segmented-control", async (page, errors) => {
      const preview = demo(page)
      const calendar = preview.getByRole("radio", { name: "Calendar" })
      await calendar.click()
      expect(await calendar.getAttribute("aria-checked")).toBe("true")
      expect(await preview.locator(".segmented-caption strong").textContent()).toBe("calendar")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Color Picker: a preset sets the color", async () => {
    await withPreviewPage("/components/color-picker", async (page, errors) => {
      const preview = demo(page)
      await preview.getByRole("option", { name: "#22c55e" }).click()
      expect(await preview.getByRole("textbox", { name: "Color" }).inputValue()).toBe("#22c55e")
      expect(await preview.locator('input[type="hidden"][name="accent"]').inputValue()).toBe("#22c55e")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("File Input: picked files are listed and can be removed", async () => {
    await withPreviewPage("/components/file-input", async (page, errors) => {
      const preview = demo(page)
      await preview.locator('[data-slot="file-input-input"]').setInputFiles([
        { name: "notes.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") },
        { name: "script.sh", mimeType: "text/x-sh", buffer: Buffer.from("echo") },
      ])
      await preview.getByText("notes.pdf").waitFor()
      // The shell script fails `accept`, so it's reported, not listed.
      expect(await preview.locator('[data-slot="file-input-item"]').count()).toBe(1)
      expect(await preview.getByRole("alert").textContent()).toContain("script.sh isn't an image or a PDF")
      await preview.getByRole("button", { name: "Remove notes.pdf" }).click()
      expect(await preview.locator('[data-slot="file-input-item"]').count()).toBe(0)
      expect(errors).toEqual([])
    })
  }, 60_000)
})
