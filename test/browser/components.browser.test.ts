import { afterAll, describe, expect, test } from "bun:test"
import { closeHarness, withPage } from "./harness.tsx"

afterAll(closeHarness)

const logOf = (page: import("playwright").Page) => page.evaluate(() => globalThis.fixtureLog)

describe("in a browser", () => {
  test("Collapsible opens and closes, renders state functions, calls onOpenChange", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.locator('[data-testid="collapsible"] [data-slot="collapsible-trigger"]')
      const panel = '[data-testid="collapsible"] [data-slot="collapsible-panel"]'
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      expect(await trigger.textContent()).toBe("Open")
      expect(await page.locator(panel).isVisible()).toBe(false)

      await trigger.click()
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      expect(await trigger.textContent()).toBe("Close")
      expect(await page.locator(panel).isVisible()).toBe(true)
      expect(await page.locator(panel).getAttribute("class")).toBe("panel is-open")
      expect(await trigger.getAttribute("class")).toBe("trigger")
      expect(await trigger.getAttribute("aria-controls")).toBe(await page.locator(panel).getAttribute("id"))

      await trigger.press("Enter")
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      expect(await logOf(page)).toEqual(["collapsible:true", "collapsible:false"])
      expect(errors).toEqual([])
    })
  })

  test("Tabs select by click and move with the arrow keys", async () => {
    await withPage(async (page, errors) => {
      const tab = (name: string) => page.locator('[data-testid="tabs"] [role="tab"]', { hasText: name })
      const panel = page.locator('[data-testid="tabs"] [role="tabpanel"]')
      expect(await tab("A").getAttribute("aria-selected")).toBe("true")
      expect(await panel.textContent()).toBe("Panel A")

      await tab("B").click()
      expect(await tab("B").getAttribute("aria-selected")).toBe("true")
      expect(await tab("A").getAttribute("aria-selected")).toBe("false")
      expect(await panel.textContent()).toBe("Panel B")

      await page.keyboard.press("ArrowRight")
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("C")
      expect(await panel.textContent()).toBe("Panel C")
      expect(await tab("C").getAttribute("tabindex")).toBe("0")
      expect(await tab("A").getAttribute("tabindex")).toBe("-1")

      await page.keyboard.press("Home")
      expect(await panel.textContent()).toBe("Panel A")
      expect(errors).toEqual([])
    })
  })

  test("controlled Tabs follow their parent, and a handler that prevents default skips the part's", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="controlled-tabs"]')
      const panel = root.locator('[role="tabpanel"]')
      await root.locator('[role="tab"]', { hasText: "Two" }).click()
      expect(await root.locator("output").textContent()).toBe("two")
      expect(await panel.textContent()).toBe("Second")

      await root.locator('[role="tab"]', { hasText: "Three" }).click()
      expect(await root.locator("output").textContent()).toBe("two")
      expect(await panel.textContent()).toBe("Second")

      await page.locator('[data-testid="reset-tabs"]').click()
      expect(await root.locator("output").textContent()).toBe("one")
      expect(await panel.textContent()).toBe("First")
      expect(await root.locator('[role="tab"]', { hasText: "One" }).getAttribute("aria-selected")).toBe("true")
      expect(errors).toEqual([])
    })
  })

  test("Accordion items take their value from the item around them", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="accordion"]')
      const trigger = (name: string) => root.locator('[data-slot="accordion-trigger"]', { hasText: name })
      expect(await trigger("First").getAttribute("aria-expanded")).toBe("true")
      expect(await trigger("Second").getAttribute("aria-expanded")).toBe("false")
      expect(await root.getByText("First panel").isVisible()).toBe(true)

      await trigger("Second").click()
      expect(await trigger("Second").getAttribute("aria-expanded")).toBe("true")
      expect(await trigger("First").getAttribute("aria-expanded")).toBe("false")
      expect(await root.getByText("Second panel").isVisible()).toBe(true)

      expect(await root.getByText("First panel").isVisible()).toBe(false)
      const panel = root.locator('[data-slot="accordion-panel"]', { hasText: "Second panel" })
      expect(await trigger("Second").getAttribute("aria-controls")).toBe(await panel.getAttribute("id"))
      expect(await panel.getAttribute("aria-labelledby")).toBe(await trigger("Second").getAttribute("id"))

      await trigger("First").press("Enter")
      expect(await trigger("First").getAttribute("aria-expanded")).toBe("true")
      expect(errors).toEqual([])
    })
  })

  test("Button is pending while its action runs and ignores presses meanwhile", async () => {
    await withPage(async (page, errors) => {
      const button = page.locator('[data-testid="button"] button')
      await button.click()
      expect(await button.getAttribute("aria-busy")).toBe("true")
      expect(await button.getAttribute("data-pending")).toBe("")
      // Playwright waits for an aria-disabled button to be enabled, so press it directly.
      await button.evaluate((el) => (el as HTMLButtonElement).click())
      await page.waitForFunction(() => globalThis.fixtureLog.includes("saved:1"))
      await page.waitForFunction(
        () => !document.querySelector('[data-testid="button"] button')?.hasAttribute("aria-busy"),
      )
      expect(await logOf(page)).toEqual(["saved:1"])
      expect(errors).toEqual([])
    })
  })

  test("a hand-written primitive renders through usePrimitive and part mixins", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="disclosure"]')
      const trigger = root.locator("button")
      expect(await trigger.getAttribute("data-slot")).toBe("disclosure-trigger")
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      expect(await root.locator("p").count()).toBe(0)

      await trigger.click()
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      expect(await trigger.textContent()).toBe("Hide")
      expect(await root.locator('p[data-slot="disclosure-panel"]').textContent()).toBe("Hand-written panel")

      await trigger.click()
      expect(await root.locator("p").count()).toBe(0)
      expect(await logOf(page)).toEqual(["disclosure:true", "disclosure:false"])
      expect(errors).toEqual([])
    })
  })

  test("a hand-written root shares its instance with library parts and a usePart part", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="custom-tabs"]')
      expect(await root.getAttribute("data-slot")).toBe("tabs")
      const star = root.locator('[role="tab"]', { hasText: "X" })
      expect(await star.getAttribute("class")).toBe("star on")
      expect(await root.locator("output").textContent()).toBe("x")

      await root.locator('[role="tab"]', { hasText: "Y" }).click()
      expect(await root.locator('[role="tabpanel"]').textContent()).toBe("Y panel")
      expect(await root.locator("output").textContent()).toBe("y")
      expect(await star.getAttribute("class")).toBe("star off")
      expect(await star.getAttribute("aria-selected")).toBe("false")

      await page.keyboard.press("ArrowLeft")
      expect(await star.getAttribute("class")).toBe("star on")
      expect(await root.locator('[role="tabpanel"]').textContent()).toBe("X panel")
      expect(errors).toEqual([])
    })
  })

  test("components mount, unmount and mount again cleanly", async () => {
    await withPage(async (page, errors) => {
      const root = page.locator('[data-testid="mounting"]')
      const toggle = page.locator('[data-testid="mount"]')
      for (let round = 0; round < 3; round++) {
        await toggle.click()
        expect(await root.locator('[data-slot="collapsible"]').count()).toBe(0)
        await toggle.click()
        const trigger = root.locator('[data-slot="collapsible-trigger"]')
        expect(await trigger.getAttribute("aria-expanded")).toBe("true")
        await trigger.click()
        expect(await trigger.getAttribute("aria-expanded")).toBe("false")
        expect(await root.getByText("Mounted panel").count()).toBe(0)
      }
      expect(errors).toEqual([])
    })
  })
})
