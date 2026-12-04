import { afterAll, describe, expect, test } from "bun:test"
import type { Page } from "playwright"
import { closeHarness, withPage } from "./harness.tsx"

afterAll(closeHarness)

const fixtureLog = (page: Page) => page.evaluate(() => globalThis.fixtureLog)

describe("mixins", () => {
  test("tabs bind on the app's elements, move with the keys and report changes as events", async () => {
    await withPage(async (page, errors) => {
      const one = page.getByRole("tab", { name: "One", exact: true })
      const two = page.getByRole("tab", { name: "Two", exact: true })
      expect(await one.getAttribute("aria-selected")).toBe("true")
      await expect(page.getByText("Panel two").isHidden()).resolves.toBe(true)
      expect(await one.getAttribute("aria-controls")).toBe(await page.getByText("Panel one").getAttribute("id"))

      await two.click()
      expect(await two.getAttribute("aria-selected")).toBe("true")
      expect(await page.getByText("Panel two").isVisible()).toBe(true)
      expect(await page.getByText("Panel one").isHidden()).toBe(true)
      // The app's css() styles the state from its attributes.
      expect(await two.evaluate((el) => getComputedStyle(el).fontWeight)).toBe("700")

      await page.keyboard.press("ArrowRight")
      const three = page.getByRole("tab", { name: "Three", exact: true })
      expect(await three.evaluate((el) => el === document.activeElement)).toBe(true)
      expect(await three.getAttribute("aria-selected")).toBe("true")

      const entries = (await fixtureLog(page)).filter((entry) => entry.startsWith("tabs:"))
      expect(entries).toEqual(["tabs:two:item-press:mouse:click", "tabs:three:list-navigation:keyboard:keydown"])
      expect(errors).toEqual([])
    }, "/fixtures/mixins")
  })

  test("preventDefault() on the change event cancels the change", async () => {
    await withPage(async (page, errors) => {
      const locked = page.getByRole("tab", { name: "Locked" })
      await locked.click()
      expect(await fixtureLog(page)).toContain("locked:prevented")
      expect(await locked.getAttribute("aria-selected")).toBe("false")
      expect(await page.getByRole("tab", { name: "Free" }).getAttribute("aria-selected")).toBe("true")
      expect(errors).toEqual([])
    }, "/fixtures/mixins")
  })

  test("a controlled Context follows the value the app passes back", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("tab", { name: "Y" }).click()
      expect(await page.getByTestId("controlled-value").textContent()).toBe("y")
      expect(await page.getByRole("tab", { name: "Y" }).getAttribute("aria-selected")).toBe("true")
      expect(await page.getByText("Y panel").isVisible()).toBe(true)
      expect(errors).toEqual([])
    }, "/fixtures/mixins")
  })

  test("an absent part stays in the page, hidden, and read(handle) renders its reader again", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Details" })
      const body = page.getByText("Collapsible body")
      expect(await body.count()).toBe(1)
      expect(await body.isHidden()).toBe(true)
      expect(await page.getByTestId("open-label").textContent()).toBe("Hidden")
      await trigger.click()
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      await body.waitFor({ state: "visible" })
      expect(await trigger.getAttribute("aria-controls")).toBe(await body.getAttribute("id"))
      expect(await page.getByTestId("open-label").textContent()).toBe("Showing")
      await trigger.click()
      await body.waitFor({ state: "hidden" })
      expect(await page.getByTestId("open-label").textContent()).toBe("Hidden")
      expect(errors).toEqual([])
    }, "/fixtures/mixins")
  })

  test("an accordion's ItemContext links each trigger to its panel", async () => {
    await withPage(async (page, errors) => {
      const shipping = page.getByRole("button", { name: "Shipping" })
      const billing = page.getByRole("button", { name: "Billing" })
      await shipping.click()
      expect(await shipping.getAttribute("aria-expanded")).toBe("true")
      expect(await page.getByText("Shipping details").isVisible()).toBe(true)
      expect(await page.getByText("Billing details").isHidden()).toBe(true)
      expect(await shipping.getAttribute("aria-controls")).toBe(await page.getByText("Shipping details").getAttribute("id"))
      await billing.click()
      expect(await billing.getAttribute("aria-expanded")).toBe("true")
      expect(await page.getByText("Billing details").isVisible()).toBe(true)
      expect(await billing.getAttribute("aria-controls")).toBe(await page.getByText("Billing details").getAttribute("id"))
      expect(errors).toEqual([])
    }, "/fixtures/mixins")
  })

  test("a dialog opens from its trigger and from a trigger outside its Context, and closes on Escape", async () => {
    await withPage(async (page, errors) => {
      const content = page.getByRole("dialog", { name: "Mixin dialog" })
      await page.getByRole("button", { name: "Open dialog" }).click()
      await content.waitFor()
      await page.keyboard.press("Escape")
      await content.waitFor({ state: "hidden" })

      const detached = page.getByRole("button", { name: "Detached dialog" })
      expect(await detached.getAttribute("aria-haspopup")).toBe("dialog")
      await detached.click()
      await content.waitFor()
      await page.getByRole("button", { name: "Done" }).click()
      await content.waitFor({ state: "hidden" })

      const entries = (await fixtureLog(page)).filter((entry) => entry.startsWith("dialog:"))
      expect(entries).toEqual(["dialog:true:trigger-press", "dialog:false:escape-key", "dialog:true:trigger-press", "dialog:false:close-press"])
      expect(errors).toEqual([])
    }, "/fixtures/mixins")
  })

  test("a mixin part joins a component root, whose changes reach a listener mixed into it", async () => {
    await withPage(async (page, errors) => {
      const mixinTab = page.getByRole("tab", { name: "Mixin tab" })
      await mixinTab.click()
      expect(await mixinTab.getAttribute("aria-selected")).toBe("true")
      expect(await page.getByRole("tab", { name: "Component tab" }).getAttribute("aria-selected")).toBe("false")
      expect(await fixtureLog(page)).toContain("mixed:c2")
      expect(errors).toEqual([])
    }, "/fixtures/mixins")
  })

  test("an author's handler before the part that prevents the default skips the part's", async () => {
    await withPage(async (page, errors) => {
      const p2 = page.getByRole("tab", { name: "P2" })
      await p2.click()
      expect(await p2.getAttribute("aria-selected")).toBe("false")
      expect(errors).toEqual([])
    }, "/fixtures/mixins")
  })
})
