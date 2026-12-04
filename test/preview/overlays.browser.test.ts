import { afterAll, describe, expect, test } from "bun:test"
import { closePreview, withPreviewPage } from "./harness.ts"

afterAll(closePreview)

/** Each overlay page's main demo works: it opens, does its job, and closes. */
describe("overlay demos", () => {
  test("Alert Dialog asks, and Delete runs its action", async () => {
    await withPreviewPage("/components/alert-dialog", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      await demo.getByRole("button", { name: "Delete project" }).click()
      const alert = page.getByRole("alertdialog")
      await alert.waitFor()
      expect(await alert.getAttribute("aria-labelledby")).toBeTruthy()
      await alert.getByRole("button", { name: "Delete" }).click()
      await alert.waitFor({ state: "hidden" })
      await demo.getByText("The project was deleted.").waitFor()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Dialog opens, saves its form and closes; Escape closes it too", async () => {
    await withPreviewPage("/components/dialog", async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Edit profile" })
      await trigger.click()
      const dialog = page.getByRole("dialog", { name: "Edit profile" })
      await dialog.waitFor()
      await dialog.getByLabel("Name", { exact: true }).fill("Grace Hopper")
      await dialog.getByRole("button", { name: "Save" }).click()
      await dialog.waitFor({ state: "hidden" })
      await trigger.click()
      await dialog.waitFor()
      expect(await dialog.getByLabel("Name", { exact: true }).inputValue()).toBe("Grace Hopper")
      await page.keyboard.press("Escape")
      await dialog.waitFor({ state: "hidden" })
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Drawer opens as a modal dialog and closes with Escape", async () => {
    await withPreviewPage("/components/drawer", async (page, errors) => {
      await page.getByRole("button", { name: "Today's activity" }).click()
      const drawer = page.getByRole("dialog", { name: "Today's activity" })
      await drawer.waitFor()
      expect(await drawer.getAttribute("aria-modal")).toBe("true")
      await page.keyboard.press("Escape")
      await drawer.waitFor({ state: "hidden" })
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Hover Card shows the profile on hover", async () => {
    await withPreviewPage("/components/hover-card", async (page, errors) => {
      await page.getByRole("link", { name: "@ada" }).first().hover()
      const card = page.locator('[data-slot="hover-card-content"]').first()
      await card.waitFor()
      expect(await card.textContent()).toContain("Ada Lovelace")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Popover opens beside its trigger and Escape returns focus", async () => {
    await withPreviewPage("/components/popover", async (page, errors) => {
      const trigger = page.locator(".example-preview").first().getByRole("button", { name: "Share" })
      await trigger.click()
      const popover = page.getByRole("dialog", { name: "Share this document" })
      await popover.waitFor()
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      await page.keyboard.press("Escape")
      await popover.waitFor({ state: "hidden" })
      expect(await trigger.evaluate((element) => element === document.activeElement)).toBe(true)
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Toast shows toasts, and an action runs", async () => {
    await withPreviewPage("/components/toast", async (page, errors) => {
      const region = page.getByRole("region", { name: "Notifications" })
      await page.getByRole("button", { name: "Show a toast" }).click()
      await region.getByText("Event created").waitFor()
      await page.getByRole("button", { name: "With an action" }).click()
      await region.getByRole("button", { name: "Undo" }).click()
      await region.getByText("Message unsent").waitFor()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Tooltip names an icon button and shows on hover", async () => {
    await withPreviewPage("/components/tooltip", async (page, errors) => {
      const bold = page.getByRole("button", { name: "Bold" })
      await bold.hover()
      const tooltip = page.getByRole("tooltip", { name: "Bold" })
      await tooltip.waitFor()
      expect(await tooltip.isVisible()).toBe(true)
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Menu opens, and choosing an item runs onAction", async () => {
    await withPreviewPage("/components/menu", async (page, errors) => {
      const demo = page.locator(".example-preview").first()
      await demo.getByRole("button", { name: "Options" }).click()
      const menu = page.getByRole("menu", { name: "Options" })
      await menu.waitFor()
      // A shortcut's text follows the platform once the browser knows it, like its aria-keyshortcuts.
      const item = menu.getByRole("menuitem", { name: /New tab/ })
      const apple = await page.evaluate(() => /Mac|iPhone|iPad/.test(navigator.platform))
      expect(await item.getAttribute("aria-keyshortcuts")).toBe(apple ? "Meta+T" : "Control+T")
      expect(await item.textContent()).toContain(apple ? "⌘T" : "Ctrl+T")
      await item.click()
      await menu.waitFor({ state: "hidden" })
      await demo.getByText("Last action: New tab").waitFor()
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Menubar moves between open menus with the arrow keys", async () => {
    await withPreviewPage("/components/menubar", async (page, errors) => {
      await page.getByRole("menubar", { name: "Editor" }).getByRole("menuitem", { name: "File" }).click()
      await page.getByRole("menu", { name: "File" }).waitFor()
      await page.keyboard.press("ArrowRight")
      await page.getByRole("menu", { name: "Edit" }).waitFor()
      await page.keyboard.press("Escape")
      await page.getByRole("menu", { name: "Edit" }).waitFor({ state: "hidden" })
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Navigation Menu opens a panel into its viewport", async () => {
    await withPreviewPage("/components/navigation-menu", async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Products" })
      await trigger.click()
      const viewport = page.locator('[data-slot="navigation-menu-viewport"]')
      await viewport.getByRole("link", { name: /Analytics/ }).waitFor()
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      await page.keyboard.press("Escape")
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      expect(errors).toEqual([])
    })
  }, 60_000)

  test("Trigger Menu suggests people after @ and inserts the chosen one", async () => {
    await withPreviewPage("/components/trigger-menu", async (page, errors) => {
      const input = page.getByRole("combobox", { name: "Comment" }).or(page.getByLabel("Comment"))
      await input.first().click()
      await page.keyboard.type("Thanks @gra")
      const option = page.getByRole("option", { name: "Grace Hopper" })
      await option.waitFor()
      await page.keyboard.press("Enter")
      await option.waitFor({ state: "hidden" })
      expect(await input.first().inputValue()).toContain("@Grace Hopper")
      expect(errors).toEqual([])
    })
  }, 60_000)
})
