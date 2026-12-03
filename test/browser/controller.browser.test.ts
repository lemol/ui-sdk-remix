import { afterAll, describe, expect, test } from "bun:test"
import { closeHarness, withPage } from "./harness.tsx"

afterAll(closeHarness)

describe("controllers", () => {
  test("a trigger outside its root connects through the root's controller", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Detached trigger" })
      expect(await trigger.getAttribute("data-slot")).toBe("popover-trigger")
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      await trigger.click()
      const content = page.getByRole("dialog", { name: "Linked" })
      await content.waitFor()
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      expect(await trigger.getAttribute("aria-controls")).toBe(await content.getAttribute("id"))
      await page.keyboard.press("Escape")
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      expect(errors).toEqual([])
    }, "/fixtures/controller")
  })
})
