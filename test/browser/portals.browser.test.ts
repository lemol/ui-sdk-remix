import { afterAll, describe, expect, test } from "bun:test"
import { closeHarness, withPage } from "./harness.tsx"

afterAll(closeHarness)

const path = "/fixtures/portals"

describe("container", () => {
  test("a Popover's content renders into its root's container and keeps working", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Open popover" })
      await trigger.click()
      const content = page.locator('#portal-host [data-slot="popover-content"]')
      await content.waitFor()
      expect(await page.locator('#app [data-slot="popover-content"]').count()).toBe(0)
      expect(await page.getByRole("dialog", { name: "Ported" }).count()).toBe(1)
      expect(await trigger.getAttribute("aria-controls")).toBe(await content.getAttribute("id"))
      await page.getByRole("button", { name: "Close popover" }).click()
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("Open popover")
      expect(errors).toEqual([])
    }, path)
  })

  test("a popover written with mixins works through a Portal around its content", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Open mixin popover" })
      const content = page.locator('#mixin-host [data-slot="popover-content"]')
      expect(await content.isHidden()).toBe(true)
      await trigger.click()
      await page.getByRole("dialog", { name: "Mixed in" }).waitFor()
      expect(await content.isVisible()).toBe(true)
      expect(await trigger.getAttribute("aria-controls")).toBe(await content.getAttribute("id"))
      await page.getByRole("button", { name: "Close mixin popover" }).click()
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      expect(await content.isHidden()).toBe(true)
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("Open mixin popover")
      expect(errors).toEqual([])
    }, path)
  })

  test("a shadow root as the container takes a Popover's content, which keeps working", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Open shadow popover" })
      await trigger.click()
      const content = page.locator('#shadow-host [data-slot="popover-content"]')
      await content.waitFor()
      expect(await content.evaluate((el) => el.getRootNode() instanceof ShadowRoot)).toBe(true)
      expect(await page.getByRole("dialog", { name: "In shadow" }).count()).toBe(1)
      await page.getByRole("button", { name: "Close shadow popover" }).click()
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      await content.waitFor({ state: "detached" })
      expect(errors).toEqual([])
    }, path)
  })

  test("an element of an iframe's document as the container takes a Popover's content", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Open framed popover" })
      await trigger.click()
      const inside = page.frameLocator("#frame-host")
      const content = inside.locator('[data-slot="popover-content"]')
      await content.waitFor({ state: "attached" })
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      expect(await inside.getByRole("dialog", { name: "Framed" }).count()).toBe(1)
      // Closed from the page: a press or a key inside the frame doesn't reach its parts.
      await trigger.click()
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      await content.waitFor({ state: "detached" })
      expect(errors).toEqual([])
    }, path)
  })

  test("a Menu and a Select render their content into the container and select from it", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Actions" }).click()
      const menu = page.locator('#portal-host [role="menu"]')
      await menu.waitFor()
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      expect(await page.evaluate(() => globalThis.fixtureLog)).toContain("menu:copy")

      await page.getByRole("combobox", { name: "Fruit" }).click()
      const list = page.locator('#portal-host [role="listbox"]')
      await list.waitFor()
      await list.getByRole("option", { name: "Pear" }).click()
      expect(await page.locator('[data-testid="picked"]').textContent()).toBe("pear")
      expect(await page.getByRole("combobox", { name: "Fruit" }).textContent()).toContain("Pear")
      expect(errors).toEqual([])
    }, path)
  })

  test("a content part's own container wins, and its portal goes when it closes", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Open dialog" }).click()
      await page.locator('#dialog-host [role="dialog"]').waitFor()
      expect(await page.getByRole("dialog", { name: "Hosted dialog" }).count()).toBe(1)
      await page.getByRole("button", { name: "Done" }).click()
      await page.locator('#dialog-host [role="dialog"]').waitFor({ state: "detached" })
      expect(errors).toEqual([])
    }, path)
  })

  test("a NavigationMenu's open content renders into its viewport", async () => {
    await withPage(async (page, errors) => {
      const viewport = page.locator('[data-testid="nav-viewport"]')
      await page.getByRole("button", { name: "Docs" }).click()
      await viewport.getByRole("link", { name: "Guides" }).waitFor()
      expect(await page.getByRole("button", { name: "Docs" }).getAttribute("aria-expanded")).toBe("true")
      // The open viewport covers the unstyled list, so switch with the keyboard.
      await page.getByRole("button", { name: "Blog" }).focus()
      await page.keyboard.press("Enter")
      await viewport.getByRole("link", { name: "Posts" }).waitFor()
      expect(await viewport.getByRole("link", { name: "Guides" }).count()).toBe(0)
      await page.keyboard.press("Escape")
      await viewport.getByRole("link", { name: "Posts" }).waitFor({ state: "detached" })
      expect(errors).toEqual([])
    }, path)
  })

  test("a NumberInput's scrub cursor renders on document.body while scrubbing", async () => {
    await withPage(async (page, errors) => {
      const area = page.locator('[data-testid="scrub"]')
      const box = (await area.boundingBox())!
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      const cursor = page.locator('body > [data-testid="scrub-cursor"]')
      await cursor.waitFor({ state: "attached" })
      expect(await area.locator('[data-testid="scrub-cursor"]').count()).toBe(0)
      await page.mouse.up()
      await cursor.waitFor({ state: "detached" })
      expect(errors).toEqual([])
    }, path)
  })

  test("in a sheet, a Combobox's input moves into the sheet's header and back", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Show cities" }).click()
      const sheet = page.locator('[data-testid="city-sheet"]')
      await sheet.waitFor()
      const input = sheet.locator('[data-slot="combobox-header"] [data-testid="city-input"]')
      await input.waitFor()
      await input.focus()
      await page.keyboard.type("lu", { delay: 0 })
      await sheet.getByRole("option", { name: "Luanda" }).click()
      await sheet.waitFor({ state: "hidden" })
      const back = page.locator('[data-testid="city-input"]')
      expect(await back.count()).toBe(1)
      expect(await page.locator('[data-slot="combobox-header"]').count()).toBe(0)
      expect(await back.inputValue()).toBe("Luanda")
      expect(errors).toEqual([])
    }, path)
  })
})
