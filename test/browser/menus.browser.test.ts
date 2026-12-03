import { afterAll, describe, expect, test } from "bun:test"
import type { Page } from "playwright"
import { closeHarness, withPage } from "./harness.tsx"

afterAll(closeHarness)

const path = "/fixtures/menus"
const fixtureLog = (page: Page) => page.evaluate(() => globalThis.fixtureLog)
const focused = (page: Page) => page.evaluate(() => document.activeElement?.textContent?.trim() ?? "")

describe("menus in the browser", () => {
  test("a Menu opens, moves with arrow keys, runs items and closes", async () => {
    await withPage(async (page, errors) => {
      const section = page.locator('[data-testid="menu"]')
      const trigger = section.getByRole("button", { name: "Edit" })
      await trigger.click()
      const menu = page.getByRole("menu")
      await menu.waitFor()
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")

      await page.keyboard.press("ArrowDown")
      expect(await focused(page)).toBe("Copy")
      await page.keyboard.press("ArrowDown")
      // A disabled item still takes focus, so it can be found.
      expect(await focused(page)).toBe("Paste")
      expect(await page.getByRole("menuitem", { name: "Paste" }).getAttribute("aria-disabled")).toBe("true")
      await page.keyboard.press("ArrowUp")
      expect(await focused(page)).toBe("Copy")
      await page.keyboard.press("Enter")
      await menu.waitFor({ state: "detached" })
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      expect(await fixtureLog(page)).toEqual(["select:copy", "action:copy"])

      await trigger.click()
      await page.getByRole("menu").waitFor()
      await page.keyboard.press("Escape")
      await page.getByRole("menu").waitFor({ state: "detached" })
      expect(await focused(page)).toBe("Edit")
      expect(errors).toEqual([])
    }, path)
  })

  test("checkbox and radio items toggle and report", async () => {
    await withPage(async (page, errors) => {
      await page.locator('[data-testid="menu"]').getByRole("button", { name: "Edit" }).click()
      const ruler = page.getByRole("menuitemcheckbox", { name: "Ruler" })
      expect(await ruler.getAttribute("aria-checked")).toBe("false")
      await ruler.click()
      expect(await ruler.getAttribute("aria-checked")).toBe("true")
      expect(await ruler.locator('[data-slot="menu-item-indicator"]').count()).toBe(1)

      const large = page.getByRole("menuitemradio", { name: "Large" })
      const small = page.getByRole("menuitemradio", { name: "Small" })
      expect(await small.getAttribute("aria-checked")).toBe("true")
      await large.click()
      expect(await large.getAttribute("aria-checked")).toBe("true")
      expect(await small.getAttribute("aria-checked")).toBe("false")
      expect(await page.getByRole("group", { name: "Size" }).count()).toBe(1)
      expect(await fixtureLog(page)).toEqual(["ruler:true", "size:large"])
      expect(errors).toEqual([])
    }, path)
  })

  test("a submenu opens from its item with the arrow key", async () => {
    await withPage(async (page, errors) => {
      await page.locator('[data-testid="menu"]').getByRole("button", { name: "Edit" }).click()
      const share = page.getByRole("menuitem", { name: "Share" })
      await share.focus()
      await page.keyboard.press("ArrowRight")
      await page.getByRole("menuitem", { name: "Email" }).waitFor()
      expect(await share.getAttribute("aria-expanded")).toBe("true")
      expect(await focused(page)).toBe("Email")
      await page.keyboard.press("ArrowLeft")
      await page.getByRole("menuitem", { name: "Email" }).waitFor({ state: "detached" })
      expect(await focused(page)).toBe("Share")
      expect(errors).toEqual([])
    }, path)
  })

  test("a Menu renders its items data", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Data menu" }).click()
      await page.getByRole("menuitem", { name: "Report spam" }).click()
      expect(await fixtureLog(page)).toEqual(["data:spam"])
      expect(errors).toEqual([])
    }, path)
  })

  test("a Menubar moves between its menus with arrow keys", async () => {
    await withPage(async (page, errors) => {
      const bar = page.getByRole("menubar")
      const file = bar.getByRole("menuitem", { name: "File" })
      await file.focus()
      await page.keyboard.press("ArrowRight")
      expect(await focused(page)).toBe("View")
      await page.keyboard.press("ArrowLeft")
      expect(await focused(page)).toBe("File")

      await page.keyboard.press("Enter")
      await page.getByRole("menuitem", { name: "New" }).waitFor()
      expect(await file.getAttribute("aria-expanded")).toBe("true")
      await page.keyboard.press("ArrowRight")
      await page.getByRole("menuitem", { name: "Zoom" }).waitFor()
      expect(await file.getAttribute("aria-expanded")).toBe("false")
      expect(await bar.getByRole("menuitem", { name: "View" }).getAttribute("aria-expanded")).toBe("true")
      expect(errors).toEqual([])
    }, path)
  })

  test("a Toolbar has one tab stop and moves focus with arrow keys", async () => {
    await withPage(async (page, errors) => {
      const toolbar = page.getByRole("toolbar", { name: "Format" })
      const tabbable = await toolbar.locator('[tabindex="0"]').count()
      expect(tabbable).toBe(1)
      await toolbar.getByRole("button", { name: "Bold" }).focus()
      await page.keyboard.press("ArrowRight")
      expect(await focused(page)).toBe("Italic")
      await page.keyboard.press("ArrowRight")
      expect(await focused(page)).toBe("Left")
      await page.keyboard.press("ArrowRight")
      expect(await focused(page)).toBe("Right")
      // A Toggle inside the toolbar joins its arrow-key focus.
      await page.keyboard.press("ArrowRight")
      expect(await focused(page)).toBe("Pin")
      await page.keyboard.press("Enter")
      expect(await toolbar.getByRole("button", { name: "Pin" }).getAttribute("aria-pressed")).toBe("true")
      await page.keyboard.press("End")
      expect(await focused(page)).toBe("Pin")
      await page.keyboard.press("Home")
      expect(await focused(page)).toBe("Bold")
      expect(await toolbar.getByRole("button", { name: "Bold" }).getAttribute("tabindex")).toBe("0")
      expect(errors).toEqual([])
    }, path)
  })

  test("a NavigationMenu opens its content on press and on hover", async () => {
    await withPage(async (page, errors) => {
      const nav = page.getByRole("navigation", { name: "Main" })
      const products = nav.getByRole("button", { name: "Products" })
      await products.click()
      await page.getByRole("link", { name: "Analytics" }).waitFor()
      expect(await products.getAttribute("aria-expanded")).toBe("true")
      await products.click()
      await page.getByRole("link", { name: "Analytics" }).waitFor({ state: "hidden" })
      expect(await products.getAttribute("aria-expanded")).toBe("false")

      await nav.getByRole("button", { name: "Company" }).hover()
      await page.getByRole("link", { name: "About" }).waitFor()
      expect(await nav.getByRole("button", { name: "Company" }).getAttribute("aria-expanded")).toBe("true")
      expect(errors).toEqual([])
    }, path)
  })

  test("a HoverCard opens on hover and on focus", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("link", { name: "@ada" })
      await trigger.hover()
      const card = page.getByText("Ada Lovelace")
      await card.waitFor()
      await page.mouse.move(0, 0)
      await card.waitFor({ state: "hidden" })
      // Focus from the keyboard opens it too.
      await page.getByRole("button", { name: "Before card" }).focus()
      await page.keyboard.press("Tab")
      expect(await focused(page)).toBe("@ada")
      await card.waitFor()
      expect(errors).toEqual([])
    }, path)
  })

  test("a Drawer opens as a modal dialog and closes", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Open drawer" }).click()
      const drawer = page.getByRole("dialog", { name: "Settings" })
      await drawer.waitFor()
      await drawer.getByRole("button", { name: "Done" }).click()
      await drawer.waitFor({ state: "hidden" })
      expect(await fixtureLog(page)).toEqual(["drawer:true", "drawer:false"])
      expect(errors).toEqual([])
    }, path)
  })
})
