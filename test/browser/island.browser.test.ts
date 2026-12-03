import { afterAll, describe, expect, test } from "bun:test"
import { closeHarness, serverHtml, withPage } from "./harness.tsx"

afterAll(closeHarness)

describe("a server-rendered island", () => {
  test("the server renders every part's attributes and the native input, before any script", async () => {
    const html = await serverHtml("/island")
    expect(html).toContain('role="tab"')
    expect(html).toMatch(/aria-selected="true"[^>]*>Advanced</)
    expect(html).toContain("Advanced settings")
    expect(html).not.toContain("General settings")
    expect(html).toMatch(/<button data-slot="switch" role="switch" type="button" aria-checked="true"/)
    expect(html).toMatch(/<input data-slot="switch-input" type="checkbox" name="notifications" value="on"[^>]* checked \/>/)
    expect(html).toMatch(/role="progressbar"[^>]*aria-valuenow="25"/)
    expect(html).toContain('aria-pressed="true" data-pressed=""')
    expect(html).toContain('"exportName":"Island"')
  })

  test("hydrates, and its parts work", async () => {
    await withPage(async (page, errors) => {
      const island = page.locator('[data-testid="island"]')
      const panel = island.locator('[role="tabpanel"]')
      expect(await panel.textContent()).toBe("Advanced settings")
      await island.locator('[role="tab"]', { hasText: "General" }).click()
      expect(await panel.textContent()).toBe("General settings")
      const tab = island.locator('[role="tab"]', { hasText: "General" })
      expect(await tab.getAttribute("aria-controls")).toBe(await panel.getAttribute("id"))
      expect(errors).toEqual([])
    }, "/island")
  })

  test("Switch and ToggleGroup submit with their form", async () => {
    await withPage(async (page, errors) => {
      const form = page.locator('[data-testid="form"]')
      const submitted = page.locator('[data-testid="submitted"]')
      await form.locator('button[type="submit"]').click()
      expect(await submitted.textContent()).toBe("notifications=on")

      const toggle = form.locator('[role="switch"]')
      await toggle.click()
      expect(await toggle.getAttribute("aria-checked")).toBe("false")
      await form.locator('button[type="submit"]').click()
      expect(await submitted.textContent()).toBe("")

      await toggle.press("Space")
      expect(await toggle.getAttribute("aria-checked")).toBe("true")

      const bold = form.locator('[data-slot="toggle"]', { hasText: "Bold" })
      const italic = form.locator('[data-slot="toggle"]', { hasText: "Italic" })
      await italic.click()
      expect(await italic.getAttribute("aria-pressed")).toBe("true")
      expect(await bold.getAttribute("aria-pressed")).toBe("true")
      await bold.click()
      expect(await bold.getAttribute("aria-pressed")).toBe("false")

      await italic.focus()
      await page.keyboard.press("ArrowLeft")
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("Bold")
      expect(errors).toEqual([])
    }, "/island")
  })

  test("Progress follows the value its parent passes", async () => {
    await withPage(async (page, errors) => {
      const bar = page.locator('[role="progressbar"]')
      expect(await bar.getAttribute("aria-valuenow")).toBe("25")
      await page.locator('[data-testid="advance"]').click()
      expect(await bar.getAttribute("aria-valuenow")).toBe("50")
      expect(await page.locator('[data-testid="progress-value"]').textContent()).toBe("50%")
      expect(await bar.getAttribute("aria-labelledby")).toBe(
        await page.locator('[data-slot="progress-label"]').getAttribute("id"),
      )
      expect(errors).toEqual([])
    }, "/island")
  })

  test("Popover opens in the top layer and closes from its close button, Escape and outside presses", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.locator('[data-slot="popover-trigger"]')
      const content = page.locator('[data-slot="popover-content"]')
      expect(await content.count()).toBe(0)

      await trigger.click()
      await content.waitFor({ state: "visible" })
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      expect(await trigger.getAttribute("aria-controls")).toBe(await content.getAttribute("id"))
      expect(await content.evaluate((el) => el.matches(":popover-open"))).toBe(true)
      expect(await content.getAttribute("aria-labelledby")).toBe(
        await page.locator('[data-slot="popover-title"]').getAttribute("id"),
      )

      await page.locator('[data-slot="popover-close"]').click()
      await content.waitFor({ state: "detached" })
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("Open popover")

      await trigger.click()
      await content.waitFor({ state: "visible" })
      await page.keyboard.press("Escape")
      await content.waitFor({ state: "detached" })

      await trigger.click()
      await content.waitFor({ state: "visible" })
      await page.mouse.click(5, 5)
      await content.waitFor({ state: "detached" })
      expect(errors).toEqual([])
    }, "/island")
  })

  test("Dialog is modal, traps focus, and closes with its close buttons", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.locator('[data-slot="dialog-trigger"]')
      const content = page.locator('[data-slot="dialog-content"]')
      await trigger.click()
      await content.waitFor({ state: "visible" })
      expect(await content.getAttribute("role")).toBe("dialog")
      expect(await content.getAttribute("aria-modal")).toBe("true")
      expect(await content.getAttribute("aria-labelledby")).toBe(
        await page.locator('[data-slot="dialog-title"]').getAttribute("id"),
      )
      expect(await content.evaluate((el) => el.contains(document.activeElement))).toBe(true)
      for (let index = 0; index < 4; index++) {
        await page.keyboard.press("Tab")
        expect(await content.evaluate((el) => el.contains(document.activeElement))).toBe(true)
      }

      await page.locator('[data-slot="dialog-close"]', { hasText: "Delete" }).click()
      await content.waitFor({ state: "detached" })
      expect(await page.locator('[data-testid="dialog-result"]').textContent()).toBe("delete")
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("Open dialog")

      await trigger.click()
      await content.waitFor({ state: "visible" })
      await page.keyboard.press("Escape")
      await content.waitFor({ state: "detached" })
      expect(errors).toEqual([])
    }, "/island")
  })
})
