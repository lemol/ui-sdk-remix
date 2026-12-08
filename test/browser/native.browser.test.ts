import { afterAll, describe, expect, test } from "bun:test"
import type { Page } from "playwright"
import { browserName, closeHarness, serverHtml, withPage } from "./harness.tsx"

afterAll(closeHarness)

const fixtureLog = (page: Page) => page.evaluate(() => globalThis.fixtureLog)
const entries = async (page: Page, prefix: string) => (await fixtureLog(page)).filter((entry) => entry.startsWith(prefix))
/** Lets a frame pass, for what the parts settle after the platform acted. */
const frame = (page: Page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done))))
const dialogOf = (page: Page, name: string) => page.getByRole("dialog", { name, includeHidden: true })
const isOpen = (page: Page, name: string, role: "dialog" | "alertdialog" = "dialog") =>
  page.getByRole(role, { name, includeHidden: true }).evaluate((el) => (el as HTMLDialogElement).open)

describe("native dialog", () => {
  test("the server's HTML opens and closes with no script", async () => {
    const html = await serverHtml("/static/native")
    expect(html).not.toContain("<script")
    // State the platform changes by itself is never in the HTML, where it would go stale.
    expect(html).not.toContain("data-closed")
    expect(html).not.toContain("aria-expanded")
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Open settings" })
      const content = dialogOf(page, "Settings")
      expect(await trigger.getAttribute("command")).toBe("show-modal")
      expect(await trigger.getAttribute("commandfor")).toBe(await content.getAttribute("id"))
      expect(await content.evaluate((el) => el.localName)).toBe("dialog")

      await trigger.click()
      expect(await isOpen(page, "Settings")).toBe(true)
      expect(await content.evaluate((el) => el.matches(":modal"))).toBe(true)
      expect(await page.getByRole("dialog", { name: "Settings" }).getAttribute("aria-describedby")).toBe(
        await page.getByText("Change how the app looks.").getAttribute("id"),
      )

      await page.getByRole("button", { name: "Done" }).click()
      expect(await isOpen(page, "Settings")).toBe(false)

      await trigger.click()
      await page.keyboard.press("Escape")
      expect(await isOpen(page, "Settings")).toBe(false)
      expect(errors).toEqual([])
    }, "/static/native")
  })

  test("hydrated, it reports every change as an event with its reason, source and cause", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Open settings" })
      expect(await trigger.getAttribute("aria-expanded")).toBe("false")
      await trigger.click()
      expect(await isOpen(page, "Settings")).toBe(true)
      expect(await trigger.getAttribute("data-open")).toBe("")
      expect(await dialogOf(page, "Settings").getAttribute("data-open")).toBe("")
      // The platform focuses the element with `autofocus`.
      expect(await page.getByLabel("Name").evaluate((el) => el === document.activeElement)).toBe(true)

      await page.getByRole("button", { name: "Save" }).click()
      expect(await isOpen(page, "Settings")).toBe(false)
      expect(await dialogOf(page, "Settings").getAttribute("data-closed")).toBe("")
      // And returns focus to the button that opened it.
      expect(await trigger.evaluate((el) => el === document.activeElement)).toBe(true)

      await trigger.press("Enter")
      await page.keyboard.press("Escape")
      expect(await isOpen(page, "Settings")).toBe(false)

      await trigger.click()
      await page.mouse.click(5, 5)
      expect(await isOpen(page, "Settings")).toBe(false)

      await trigger.click()
      await page.getByRole("button", { name: "Close by form" }).click()
      await frame(page)
      expect(await isOpen(page, "Settings")).toBe(false)

      expect(await entries(page, "dialog:")).toEqual([
        "dialog:true:trigger-press:mouse:click:",
        "dialog:false:close-press:mouse:click:saved",
        "dialog:true:trigger-press:keyboard:click:",
        "dialog:false:escape-key:keyboard:keydown:",
        "dialog:true:trigger-press:mouse:click:",
        "dialog:false:outside-press:mouse:pointerdown:",
        "dialog:true:trigger-press:mouse:click:",
        "dialog:false:close-press:mouse:submit:form",
      ])
      expect((await entries(page, "dialog-complete:")).length).toBe(8)
      expect(errors).toEqual([])
    }, "/fixtures/native")
  })

  test("preventDefault() on the change event keeps it open, whatever asked", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Open locked" }).click()
      await page.getByRole("button", { name: "Try to close" }).click()
      expect(await isOpen(page, "Locked")).toBe(true)
      await page.keyboard.press("Escape")
      expect(await isOpen(page, "Locked")).toBe(true)
      await page.mouse.click(5, 5)
      expect(await isOpen(page, "Locked")).toBe(true)
      expect(await entries(page, "locked:")).toEqual([
        "locked:prevented:close-press",
        "locked:prevented:escape-key",
        "locked:prevented:outside-press",
      ])
      await page.getByRole("button", { name: "Unlock" }).click()
      await page.getByRole("button", { name: "Try to close" }).click()
      expect(await isOpen(page, "Locked")).toBe(false)
      expect(errors).toEqual([])
    }, "/fixtures/native")
  })

  test("a controlled dialog follows the app, and reopens when the app doesn't follow the platform", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Open controlled" }).click()
      expect(await isOpen(page, "Controlled")).toBe(true)
      await page.getByRole("button", { name: "Close controlled" }).click()
      expect(await isOpen(page, "Controlled")).toBe(false)
      expect(await page.getByTestId("controlled-open").textContent()).toBe("false")

      await page.getByRole("button", { name: "Open controlled" }).click()
      await page.getByRole("button", { name: "Stop following" }).click()
      await page.keyboard.press("Escape")
      expect(await isOpen(page, "Controlled")).toBe(true)
      // A form closes its dialog without asking: the app's state puts it back.
      await page.getByRole("button", { name: "Submit controlled" }).click()
      await frame(page)
      expect(await isOpen(page, "Controlled")).toBe(true)
      expect(await entries(page, "controlled:")).toEqual([
        "controlled:false:close-press",
        "controlled:false:escape-key",
        "controlled:false:close-press",
      ])
      expect(errors).toEqual([])
    }, "/fixtures/native")
  })

  test("a controller opens it from anywhere with a payload, and resolves with how it closed", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Open remote" }).click()
      expect(await isOpen(page, "Remote")).toBe(true)
      expect(await page.getByTestId("remote-payload").textContent()).toBe("Ada")
      await page.getByRole("button", { name: "Done" }).click()
      expect(await isOpen(page, "Remote")).toBe(false)
      expect(await entries(page, "remote:")).toEqual(["remote:close-press:done"])

      // A trigger outside the Context, connected through the controller.
      await page.getByRole("button", { name: "Open for Grace" }).click()
      expect(await isOpen(page, "Remote")).toBe(true)
      expect(await page.getByTestId("remote-payload").textContent()).toBe("Grace")
      expect(errors).toEqual([])
    }, "/fixtures/native")
  })

  test("a signal closes only the opening it was given for", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Open with a signal" }).click()
      expect(await isOpen(page, "Remote")).toBe(true)
      await page.keyboard.press("Escape")
      expect(await isOpen(page, "Remote")).toBe(false)
      expect(await entries(page, "signal:")).toEqual(["signal:escape-key"])

      // Someone else opens it: the signal of the opening that ended closes nothing.
      await page.getByRole("button", { name: "Open for Grace" }).click()
      await page.evaluate(() => globalThis.abortRemote?.())
      await frame(page)
      expect(await isOpen(page, "Remote")).toBe(true)

      // While its own opening lasts, it closes it.
      await page.keyboard.press("Escape")
      await page.getByRole("button", { name: "Open with a signal" }).click()
      await page.evaluate(() => globalThis.abortRemote?.())
      await frame(page)
      expect(await isOpen(page, "Remote")).toBe(false)
      expect(await entries(page, "signal:")).toEqual(["signal:escape-key", "signal:imperative"])
      expect(errors).toEqual([])
    }, "/fixtures/native")
  })

  test("an alert dialog ignores a press outside and reports the dismissals it refuses", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Delete project" }).click()
      const alert = page.getByRole("alertdialog", { name: "Delete this project?" })
      expect(await alert.isVisible()).toBe(true)
      expect(await page.getByRole("button", { name: "Cancel" }).evaluate((el) => el === document.activeElement)).toBe(true)
      await page.mouse.click(5, 5)
      expect(await isOpen(page, "Delete this project?", "alertdialog")).toBe(true)
      await page.keyboard.press("Escape")
      expect(await isOpen(page, "Delete this project?", "alertdialog")).toBe(false)

      await page.getByRole("button", { name: "Delete project" }).click()
      await page.getByRole("button", { name: "Make it stay" }).click()
      expect(await alert.getAttribute("closedby")).toBe("none")
      await page.keyboard.press("Escape")
      expect(await isOpen(page, "Delete this project?", "alertdialog")).toBe(true)
      await page.getByRole("button", { name: "Delete", exact: true }).click()
      expect(await isOpen(page, "Delete this project?", "alertdialog")).toBe(false)

      expect(await entries(page, "alert")).toEqual([
        "alert:true:trigger-press",
        "alert-attempt:outside-press",
        "alert:false:escape-key",
        "alert:true:trigger-press",
        "alert-attempt:escape-key",
        "alert:false:close-press",
      ])
      expect(errors).toEqual([])
    }, "/fixtures/native")
  })

  test("a non-modal dialog opens in place and leaves the page usable", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Open inline" })
      expect(await trigger.getAttribute("command")).toBeNull()
      await trigger.click()
      expect(await isOpen(page, "Inline")).toBe(true)
      expect(await dialogOf(page, "Inline").evaluate((el) => el.matches(":modal"))).toBe(false)
      await trigger.click()
      expect(await isOpen(page, "Inline")).toBe(false)
      expect(await entries(page, "inline:")).toEqual(["inline:true:trigger-press", "inline:false:trigger-press"])
      expect(errors).toEqual([])
    }, "/fixtures/native")
  })
})

describe("native dialog, where the browser has no `closedby`", () => {
  test("Escape and a press outside close a non-modal dialog", async () => {
    await withPage(async (page, errors) => {
      // As in such a browser: no property to find, and no attribute for the platform to follow.
      await page.evaluate(() => delete (HTMLDialogElement.prototype as { closedBy?: string }).closedBy)
      await dialogOf(page, "Inline").evaluate((el) => el.removeAttribute("closedby"))
      const trigger = page.getByRole("button", { name: "Open inline" })
      await trigger.click()
      expect(await isOpen(page, "Inline")).toBe(true)
      await page.keyboard.press("Escape")
      expect(await isOpen(page, "Inline")).toBe(false)

      await trigger.click()
      // A press inside it keeps it open.
      await dialogOf(page, "Inline").click({ position: { x: 2, y: 2 } })
      expect(await isOpen(page, "Inline")).toBe(true)
      await page.mouse.click(5, 700)
      expect(await isOpen(page, "Inline")).toBe(false)

      // The trigger's press is its own: it isn't a press outside first.
      await trigger.click()
      await trigger.click()
      expect(await isOpen(page, "Inline")).toBe(false)
      expect(await entries(page, "inline:")).toEqual([
        "inline:true:trigger-press",
        "inline:false:escape-key",
        "inline:true:trigger-press",
        "inline:false:outside-press",
        "inline:true:trigger-press",
        "inline:false:trigger-press",
      ])
      expect(errors).toEqual([])
    }, "/fixtures/native")
  })
})

const rectOf = (page: Page, name: string, role: "dialog" | "button" = "dialog") =>
  page.getByRole(role, { name, includeHidden: true }).evaluate((el) => {
    const { left, top, right, bottom } = el.getBoundingClientRect()
    return { left, top, right, bottom }
  })
const isShown = (page: Page, name: string) =>
  page.getByRole("dialog", { name, includeHidden: true }).evaluate((el) => el.matches(":popover-open"))

describe("native popover", () => {
  test("the server's HTML opens, places and closes it with no script", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Filters" })
      const content = page.getByRole("dialog", { name: "Filter by", includeHidden: true })
      expect(await trigger.getAttribute("popovertarget")).toBe(await content.getAttribute("id"))
      expect(await content.getAttribute("popover")).toBe("auto")
      await trigger.click()
      expect(await isShown(page, "Filter by")).toBe(true)
      // Under the trigger, lined up with its start, 8px away: CSS anchor positioning.
      expect(await rectOf(page, "Filter by")).toEqual({ left: 300, top: 138, right: 500, bottom: 238 })
      await page.getByRole("button", { name: "Apply" }).click()
      expect(await isShown(page, "Filter by")).toBe(false)
      await trigger.click()
      await page.keyboard.press("Escape")
      expect(await isShown(page, "Filter by")).toBe(false)
      expect(errors).toEqual([])
    }, "/static/native")
  })

  test("hydrated, it reports every change with its reason, and stays where CSS puts it", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Filters" })
      await trigger.click()
      expect(await isShown(page, "Filter by")).toBe(true)
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      expect(await rectOf(page, "Filter by")).toEqual({ left: 300, top: 138, right: 500, bottom: 238 })
      await trigger.click()
      expect(await isShown(page, "Filter by")).toBe(false)

      await trigger.click()
      await page.getByRole("button", { name: "Apply" }).click()
      expect(await isShown(page, "Filter by")).toBe(false)
      // The platform returns focus to the trigger it opened from.
      expect(await trigger.evaluate((el) => el === document.activeElement)).toBe(true)

      await trigger.press("Enter")
      await page.keyboard.press("Escape")
      await frame(page)
      expect(await isShown(page, "Filter by")).toBe(false)

      await trigger.click()
      await page.mouse.click(700, 20)
      await frame(page)
      expect(await isShown(page, "Filter by")).toBe(false)

      expect(await entries(page, "popover:")).toEqual([
        "popover:true:trigger-press:mouse:click",
        "popover:false:trigger-press:mouse:click",
        "popover:true:trigger-press:mouse:click",
        "popover:false:close-press:mouse:click",
        "popover:true:trigger-press:keyboard:click",
        "popover:false:escape-key:keyboard:keydown",
        "popover:true:trigger-press:mouse:click",
        "popover:false:outside-press:mouse:pointerdown",
      ])
      expect((await entries(page, "popover-complete:")).length).toBe(8)
      expect(errors).toEqual([])
    }, "/fixtures/native-popover")
  })

  test("it flips to the other side where there isn't room", async () => {
    await withPage(async (page, errors) => {
      await page.setViewportSize({ width: 800, height: 600 })
      await page.getByRole("button", { name: "Low", exact: true }).click()
      const rect = await rectOf(page, "Low popover")
      // Above the trigger, which sits at 560, with the default gap of 4.
      expect(rect.bottom).toBe(556)
      expect(rect.left).toBe(260)
      expect(errors).toEqual([])
    }, "/fixtures/native-popover")
  })

  test("a canceled dismissal shows it again, and a canceled press never hides it", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Open locked" }).click()
      await page.getByRole("button", { name: "Try to close" }).click()
      expect(await isShown(page, "Locked")).toBe(true)
      await page.keyboard.press("Escape")
      await frame(page)
      expect(await isShown(page, "Locked")).toBe(true)
      expect(await entries(page, "locked:")).toEqual(["locked:prevented:close-press", "locked:prevented:escape-key"])
      await page.getByRole("button", { name: "Unlock" }).click()
      await page.keyboard.press("Escape")
      await frame(page)
      expect(await isShown(page, "Locked")).toBe(false)
      expect(errors).toEqual([])
    }, "/fixtures/native-popover")
  })

  test("a controlled popover that isn't dismissible is manual: only its parts and the app close it", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Toggle controlled" }).click()
      expect(await isShown(page, "Controlled")).toBe(true)
      expect(await page.getByRole("dialog", { name: "Controlled" }).getAttribute("popover")).toBe("manual")
      await page.keyboard.press("Escape")
      await page.mouse.click(700, 20)
      await frame(page)
      expect(await isShown(page, "Controlled")).toBe(true)
      await page.getByRole("button", { name: "Close controlled" }).click()
      expect(await isShown(page, "Controlled")).toBe(false)
      expect(await page.getByTestId("controlled-open").textContent()).toBe("false")
      expect(await entries(page, "controlled:")).toEqual(["controlled:false:close-press"])
      expect(errors).toEqual([])
    }, "/fixtures/native-popover")
  })

  test("one popover serves many triggers, with each one's payload, against the one that opened it", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Row one" }).click()
      expect(await page.getByTestId("row-payload").textContent()).toBe("one")
      expect((await rectOf(page, "Row")).left).toBe(20)
      await page.getByRole("button", { name: "Row two" }).click()
      await frame(page)
      expect(await isShown(page, "Row")).toBe(true)
      expect(await page.getByTestId("row-payload").textContent()).toBe("two")
      expect((await rectOf(page, "Row")).left).toBe(420)
      expect(errors).toEqual([])
    }, "/fixtures/native-popover")
  })
})

describe("native popover, from what isn't its own button", () => {
  test("a trigger the browser doesn't know as the popover's still closes it", async () => {
    await withPage(async (page, errors) => {
      // As on an element that takes no `popovertarget`: the platform dismisses the popover for the press.
      const trigger = page.getByRole("button", { name: "Filters" })
      await trigger.evaluate((el) => el.removeAttribute("popovertarget"))
      await trigger.click()
      expect(await isShown(page, "Filter by")).toBe(true)
      await trigger.click()
      await frame(page)
      expect(await isShown(page, "Filter by")).toBe(false)
      expect(await entries(page, "popover:")).toEqual([
        "popover:true:trigger-press:mouse:click",
        "popover:false:trigger-press:mouse:click",
      ])
      expect(errors).toEqual([])
    }, "/fixtures/native-popover")
  })

  test("a controller opens it against any element, and hands its return value to whoever opened it", async () => {
    await withPage(async (page, errors) => {
      const anchorOf = (name: string) =>
        page.getByRole("button", { name }).evaluate((el) => (el as HTMLElement).style.getPropertyValue("anchor-name"))
      await page.getByRole("button", { name: "Row three" }).click()
      expect(await isShown(page, "Row")).toBe(true)
      expect(await page.getByTestId("row-payload").textContent()).toBe("three")
      // Against the element it was opened from, which isn't one of its triggers.
      expect((await rectOf(page, "Row")).left).toBe(820)
      await page.getByRole("button", { name: "Save row" }).click()
      expect(await isShown(page, "Row")).toBe(false)
      expect(await entries(page, "row:")).toEqual(["row:imperative:saved"])

      // A trigger opens it next: the element gives the anchor's name back.
      await page.getByRole("button", { name: "Row one" }).click()
      expect((await rectOf(page, "Row")).left).toBe(20)
      expect(await anchorOf("Row three")).toBe("")
      expect(await anchorOf("Row one")).not.toBe("none")
      // The signal of the opening that ended closes nothing.
      await page.evaluate(() => globalThis.abortRow?.())
      await frame(page)
      expect(await isShown(page, "Row")).toBe(true)
      expect(errors).toEqual([])
    }, "/fixtures/native-popover")
  })
})

const detailsOpen = (page: Page, testId: string) =>
  page.getByTestId(testId).evaluate((el) => (el as HTMLDetailsElement).open)

describe("native collapsible and accordion", () => {
  test("the server's HTML opens and closes them with no script, one accordion item at a time", async () => {
    await withPage(async (page, errors) => {
      expect(await detailsOpen(page, "more")).toBe(true)
      await page.getByText("More", { exact: true }).click()
      expect(await detailsOpen(page, "more")).toBe(false)
      // Disabled, its summary takes no pointer and no Tab stop.
      await page.getByText("Off", { exact: true }).click({ force: true })
      expect(await detailsOpen(page, "off")).toBe(false)
      expect(await page.getByText("Off", { exact: true }).getAttribute("tabindex")).toBe("-1")

      expect(await detailsOpen(page, "item-a")).toBe(true)
      await page.getByText("Item b").click()
      expect(await detailsOpen(page, "item-b")).toBe(true)
      expect(await detailsOpen(page, "item-a")).toBe(false)
      expect(errors).toEqual([])
    }, "/static/native")
  })

  test("hydrated, a collapsible reports each change, and a refused one never happens", async () => {
    await withPage(async (page, errors) => {
      const summary = page.getByText("More", { exact: true })
      await summary.click()
      expect(await detailsOpen(page, "more")).toBe(true)
      expect(await page.getByTestId("more").getAttribute("data-open")).toBe("")
      await summary.press("Enter")
      expect(await detailsOpen(page, "more")).toBe(false)
      // A script opens it, like find in page does: reported after the fact.
      await page.getByTestId("more").evaluate((el) => ((el as HTMLDetailsElement).open = true))
      await frame(page)
      expect(await entries(page, "details:")).toEqual([
        "details:true:trigger-press:mouse:click",
        "details:false:trigger-press:keyboard:click",
        "details:true:imperative:programmatic:undefined",
      ])
      expect((await entries(page, "details-complete:")).length).toBe(3)

      await page.getByRole("button", { name: "Lock details" }).click()
      await summary.click()
      expect(await detailsOpen(page, "more")).toBe(true)
      await page.getByTestId("more").evaluate((el) => ((el as HTMLDetailsElement).open = false))
      await frame(page)
      await frame(page)
      // Refused after the fact, it's put back.
      expect(await detailsOpen(page, "more")).toBe(true)
      expect(errors).toEqual([])
    }, "/fixtures/native-disclosure")
  })

  test("a controlled collapsible follows the app, and a disabled one stays put", async () => {
    await withPage(async (page, errors) => {
      const summary = page.getByText("Controlled", { exact: true })
      expect(await detailsOpen(page, "controlled")).toBe(true)
      await summary.click()
      expect(await detailsOpen(page, "controlled")).toBe(false)
      await page.getByRole("button", { name: "Toggle disabled" }).click()
      await summary.click({ force: true })
      await summary.dispatchEvent("click")
      expect(await detailsOpen(page, "controlled")).toBe(false)
      await page.getByRole("button", { name: "Toggle disabled" }).click()
      await page.getByRole("button", { name: "Stop following details" }).click()
      await summary.click()
      expect(await detailsOpen(page, "controlled")).toBe(false)
      expect(await entries(page, "controlled:")).toEqual(["controlled:false", "controlled:true"])
      expect(errors).toEqual([])
    }, "/fixtures/native-disclosure")
  })

  test("an accordion keeps one item open, reports its value, and opens from a controller", async () => {
    await withPage(async (page, errors) => {
      expect(await detailsOpen(page, "item-a")).toBe(true)
      await page.getByText("Item b").click()
      expect(await detailsOpen(page, "item-b")).toBe(true)
      expect(await detailsOpen(page, "item-a")).toBe(false)
      await page.getByText("Item b").click()
      expect(await detailsOpen(page, "item-b")).toBe(false)
      // A disabled item's summary does nothing.
      await page.getByText("Item c").click({ force: true })
      expect(await detailsOpen(page, "item-c")).toBe(false)
      await page.getByRole("button", { name: "Open b from outside" }).click()
      expect(await detailsOpen(page, "item-b")).toBe(true)
      // A script opens another: the browser closes its sibling, and both are reported as one value.
      await page.getByTestId("item-a").evaluate((el) => ((el as HTMLDetailsElement).open = true))
      await frame(page)
      expect(await detailsOpen(page, "item-a")).toBe(true)
      expect(await detailsOpen(page, "item-b")).toBe(false)
      expect(await entries(page, "accordion:")).toEqual([
        "accordion:b:trigger-press:click",
        "accordion::trigger-press:click",
        "accordion:b:imperative:undefined",
        "accordion:a:imperative:undefined",
      ])
      expect(errors).toEqual([])
    }, "/fixtures/native-disclosure")
  })

  test("several items open with `multiple`, and the last one stays open without `collapsible`", async () => {
    await withPage(async (page, errors) => {
      await page.getByText("Multi y").click()
      expect(await detailsOpen(page, "multi-x")).toBe(true)
      expect(await detailsOpen(page, "multi-y")).toBe(true)
      expect(await page.getByTestId("multi-x").getAttribute("name")).toBe(null)

      // An item's own change says who made it, as the accordion's does.
      expect(await entries(page, "multi-item:")).toEqual(["multi-item:y:true:trigger-press:mouse"])

      await page.getByText("Fixed p", { exact: true }).click()
      expect(await detailsOpen(page, "fixed-p")).toBe(true)
      await page.getByText("Fixed q", { exact: true }).click()
      expect(await detailsOpen(page, "fixed-p")).toBe(false)
      expect(await detailsOpen(page, "fixed-q")).toBe(true)
      expect(errors).toEqual([])
    }, "/fixtures/native-disclosure")
  })
})

const tipShown = (page: Page, text: string) =>
  page.getByText(text, { exact: true }).evaluate((el) => el.matches(":popover-open"))
const untilTip = (page: Page, text: string, shown: boolean) =>
  page.waitForFunction(
    ([wanted, state]) =>
      [...document.querySelectorAll("[popover]")].some(
        (el) => el.textContent?.trim() === wanted && el.matches(":popover-open") === state,
      ),
    [text, shown] as const,
    { timeout: 3000 },
  )

describe("native tooltip", () => {
  // Without script, only a browser that shows interest by itself opens it.
  test.skipIf(browserName !== "chromium")("the server's HTML shows it on hover and on focus with no script", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Save" })
      expect(await trigger.getAttribute("aria-describedby")).toBe(
        await page.getByText("Saves it", { exact: true }).getAttribute("id"),
      )
      await trigger.hover()
      await untilTip(page, "Saves it", true)
      // Above its trigger, centered, 6px away.
      const rect = await page.getByText("Saves it", { exact: true }).evaluate((el) => {
        const { left, bottom } = el.getBoundingClientRect()
        return { left, bottom }
      })
      expect(rect).toEqual({ left: 320, bottom: 294 })
      await page.mouse.move(700, 500)
      await untilTip(page, "Saves it", false)
      expect(errors).toEqual([])
    }, "/static/native")
  })

  test("hydrated, it opens for the pointer and for focus, and reports why", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Save", exact: true })
      await trigger.hover()
      await untilTip(page, "Saves it", true)
      expect(await page.getByText("Saves it", { exact: true }).getAttribute("role")).toBe("tooltip")
      const rect = await page.getByText("Saves it", { exact: true }).evaluate((el) => {
        const { left, bottom } = el.getBoundingClientRect()
        return { left, bottom }
      })
      expect(rect).toEqual({ left: 320, bottom: 294 })
      await page.mouse.move(700, 550)
      await untilTip(page, "Saves it", false)

      // Focus that follows the keyboard, which Tab gives a button except in Safari's default setup.
      await page.keyboard.press("Shift")
      await trigger.evaluate((el) => el.focus())
      await untilTip(page, "Saves it", true)
      await page.keyboard.press("Escape")
      await untilTip(page, "Saves it", false)

      const log = await entries(page, "tooltip:")
      expect(log.slice(0, 2)).toEqual(["tooltip:true:trigger-hover:pointerenter", "tooltip:false:trigger-hover:pointerleave"])
      expect(log.slice(2)).toEqual(["tooltip:true:trigger-focus:focusin", "tooltip:false:escape-key:keydown"])
      expect(errors).toEqual([])
    }, "/fixtures/native-popover")
  })

  test("where the browser has neither `interestfor` nor a hint popover, Escape still closes it", async () => {
    await withPage(async (page, errors) => {
      // As in such a browser: the parts show interest themselves, and `popover="hint"` is a manual popover.
      await page.evaluate(() => delete (HTMLButtonElement.prototype as { interestForElement?: Element }).interestForElement)
      const trigger = page.getByRole("button", { name: "Save", exact: true })
      await trigger.evaluate((el) => el.removeAttribute("interestfor"))
      await page.getByText("Saves it", { exact: true }).evaluate((el) => el.setAttribute("popover", "manual"))
      await page.keyboard.press("Shift")
      await trigger.evaluate((el) => el.focus())
      await untilTip(page, "Saves it", true)
      await page.keyboard.press("Escape")
      await untilTip(page, "Saves it", false)
      expect(await entries(page, "tooltip:")).toEqual(["tooltip:true:trigger-focus:focusin", "tooltip:false:escape-key:keydown"])
      expect(errors).toEqual([])
    }, "/fixtures/native-popover")
  })

  test("a tooltip can name its trigger, and a disabled one never opens", async () => {
    await withPage(async (page, errors) => {
      const add = page.getByRole("button", { name: "Add row" })
      expect(await add.getAttribute("aria-describedby")).toBe(null)
      await add.hover()
      await untilTip(page, "Add row", true)
      await page.getByRole("button", { name: "Muted" }).hover()
      await page.waitForTimeout(250)
      expect(await page.getByTestId("muted-tip").evaluate((el) => el.matches(":popover-open"))).toBe(false)
      expect(await page.getByRole("button", { name: "Muted" }).getAttribute("interestfor")).toBe(null)
      expect(errors).toEqual([])
    }, "/fixtures/native-popover")
  })
})

const formData = (page: Page) =>
  page.evaluate(() => Object.fromEntries(new FormData(document.querySelector("form")!) as unknown as Iterable<[string, string]>))

describe("native form controls", () => {
  test("the server's HTML carries each control's value, and a reset returns to it, with no script", async () => {
    await withPage(async (page, errors) => {
      expect(await formData(page)).toEqual({ agree: "on", name: "Ada", notes: "first", volume: "30" })
      expect(await page.getByRole("switch", { name: "Alerts" }).getAttribute("type")).toBe("checkbox")
      await page.getByRole("switch", { name: "Alerts" }).check()
      await page.getByRole("textbox", { name: "Name" }).fill("Grace")
      await page.getByRole("checkbox", { name: "Agree" }).uncheck()
      expect(await formData(page)).toEqual({ alerts: "on", name: "Grace", notes: "first", volume: "30" })
      await page.getByRole("button", { name: "Reset" }).click()
      expect(await formData(page)).toEqual({ agree: "on", name: "Ada", notes: "first", volume: "30" })
      expect(errors).toEqual([])
    }, "/static/native")
  })

  test("hydrated, each control reports its changes, adopts the element's own value, and follows a reset", async () => {
    await withPage(async (page, errors) => {
      expect(await formData(page)).toEqual({ alerts: "on", name: "Ada", plan: "pro", size: "m" })
      await page.getByRole("checkbox", { name: "Terms" }).click()
      await page.getByRole("checkbox", { name: "Terms" }).press("Space")
      await page.getByRole("switch", { name: "Alerts" }).click()
      await page.getByRole("textbox", { name: "Name" }).fill("Grace")
      await page.getByRole("combobox", { name: "Plan", exact: true }).selectOption("team")
      await page.getByRole("radio", { name: "Size l" }).click()
      await page.getByRole("radio", { name: "Size l" }).press("ArrowUp")
      expect(await formData(page)).toEqual({ name: "Grace", plan: "team", size: "m" })

      await page.getByRole("button", { name: "Reset form" }).click()
      await page.waitForFunction(() => (globalThis as any).fixtureLog.some((entry: string) => entry.startsWith("select:pro")))
      expect(await entries(page, "checkbox:")).toEqual([
        "checkbox:true:press:mouse:click",
        "checkbox:false:press:keyboard:click",
      ])
      expect(await entries(page, "switch:")).toEqual(["switch:false:press", "switch:true:reset"])
      expect(await entries(page, "input:")).toEqual(["input:Grace:input-change:input", "input:Ada:reset:undefined"])
      expect(await entries(page, "select:")).toEqual(["select:team:input-change", "select:pro:reset"])
      expect(await entries(page, "radio:")).toEqual(["radio:l:item-press:mouse", "radio:m:list-navigation:keyboard"])

      // A refused change never happens: the click is undone, the text is written back.
      await page.getByRole("button", { name: "Lock controls" }).click()
      await page.getByRole("checkbox", { name: "Terms" }).click()
      expect(await page.getByRole("checkbox", { name: "Terms" }).isChecked()).toBe(false)
      await page.getByRole("textbox", { name: "Name" }).pressSequentially("xyz")
      expect(await page.getByRole("textbox", { name: "Name" }).inputValue()).toBe("Ada")
      await page.getByRole("button", { name: "Unlock controls" }).click()

      await page.getByRole("button", { name: "Make indeterminate" }).click()
      expect(await page.getByRole("checkbox", { name: "Terms" }).evaluate((el) => (el as HTMLInputElement).indeterminate)).toBe(true)
      expect(errors).toEqual([])
    }, "/fixtures/native-controls")
  })

  test("controlled, a control shows what the app holds", async () => {
    await withPage(async (page, errors) => {
      const box = page.getByRole("checkbox", { name: "Controlled box" })
      const text = page.getByRole("textbox", { name: "Controlled text" })
      await box.click()
      expect(await box.isChecked()).toBe(true)
      await text.fill("two")
      // The app holds it in capitals: the element follows.
      expect(await text.inputValue()).toBe("TWO")
      expect(await page.getByRole("textbox", { name: "Notes" }).inputValue()).toBe("first")
      expect(await page.getByRole("combobox", { name: "Controlled plan" }).inputValue()).toBe("b")
      expect(await page.getByRole("radio", { name: "Letter x" }).isChecked()).toBe(true)

      const volume = page.getByRole("slider", { name: "Volume" })
      expect(await volume.inputValue()).toBe("30")
      await volume.press("ArrowRight")
      expect(await page.getByTestId("volume").textContent()).toBe("40")
      expect(await entries(page, "slider:")).toEqual(["slider:40:step-key"])

      // The app stops following: the elements go back to what it holds.
      await page.getByRole("button", { name: "Stop following controls" }).click()
      await box.click()
      await text.fill("three")
      await page.getByRole("radio", { name: "Letter y" }).click()
      await page.getByRole("combobox", { name: "Controlled plan" }).selectOption("a")
      await frame(page)
      await frame(page)
      expect(await box.isChecked()).toBe(true)
      expect(await text.inputValue()).toBe("TWO")
      expect(await page.getByRole("radio", { name: "Letter x" }).isChecked()).toBe(true)
      expect(await page.getByRole("combobox", { name: "Controlled plan" }).inputValue()).toBe("b")
      expect(errors).toEqual([])
    }, "/fixtures/native-controls")
  })

  test("controlled, a control goes back to what the app holds after a reset it doesn't follow", async () => {
    await withPage(async (page, errors) => {
      const held = page.getByRole("textbox", { name: "Held text" })
      await held.fill("b")
      expect(await held.inputValue()).toBe("b")
      await page.getByRole("button", { name: "Reset held" }).click()
      await frame(page)
      await frame(page)
      expect(await entries(page, "held:")).toEqual(["held:b:input-change", "held:a:reset"])
      expect(await held.inputValue()).toBe("b")
      expect(errors).toEqual([])
    }, "/fixtures/native-controls")
  })

  test("a button is pending while its action runs, and ignores presses until it's done", async () => {
    await withPage(async (page, errors) => {
      const save = page.getByRole("button", { name: "Save changes" })
      expect(await save.getAttribute("type")).toBe("button")
      await save.click()
      expect(await save.getAttribute("aria-busy")).toBe("true")
      expect(await save.getAttribute("data-pending")).toBe("")
      await save.click({ force: true })
      await page.getByRole("button", { name: "Finish saving" }).click()
      await page.waitForFunction(() => (globalThis as any).fixtureLog.includes("pending:false"))
      expect(await save.getAttribute("aria-busy")).toBe(null)
      await page.getByRole("button", { name: "Ping" }).click()
      expect(await entries(page, "action:")).toEqual(["action:1", "action:sync"])
      expect(await entries(page, "pending:")).toEqual(["pending:true", "pending:false"])
      expect(errors).toEqual([])
    }, "/fixtures/native-controls")
  })
})

const focused = (page: Page) => page.evaluate(() => document.activeElement?.textContent?.trim())
const menuShown = (page: Page) =>
  page.evaluate(() => document.querySelector('[data-slot="menu-content"]')!.matches(":popover-open"))

const item = (page: Page, text: string) => page.locator('[data-slot="menu-item"]', { hasText: text })

describe("native menu", () => {
  test("hydrated, the keyboard enters it, the arrow keys move through it, and choosing closes it", async () => {
    await withPage(async (page, errors) => {
      await page.setViewportSize({ width: 800, height: 600 })
      const trigger = page.getByRole("button", { name: "Actions" })
      // A pointer open leaves focus on the trigger; ArrowDown then enters the menu.
      await trigger.click()
      expect(await menuShown(page)).toBe(true)
      expect(await trigger.getAttribute("aria-expanded")).toBe("true")
      expect(await focused(page)).toBe("Actions")
      // The browser gives a focusgroup its menu roles; where it has none, the parts do.
      expect(await page.locator("[focusgroup]").first().getAttribute("focusgroup")).toBe("menu nomemory")
      if (browserName !== "chromium") {
        expect(await page.getByRole("menu").count()).toBe(1)
        expect(await page.getByRole("menuitem").count()).toBe(4)
        expect(await item(page, "Rename").getAttribute("tabindex")).toBe("-1")
      }
      const rect = await page.locator('[data-slot="menu-content"]').first().evaluate((el) => {
        const { left, top } = el.getBoundingClientRect()
        return { left, top }
      })
      expect(rect).toEqual({ left: 300, top: 76 })
      await page.keyboard.press("ArrowDown")
      expect(await focused(page)).toBe("Rename")
      // The disabled item is skipped, and the ends wrap.
      await page.keyboard.press("ArrowDown")
      expect(await focused(page)).toBe("Pin")
      await page.keyboard.press("End")
      expect(await focused(page)).toBe("Delete")
      await page.keyboard.press("ArrowDown")
      expect(await focused(page)).toBe("Rename")
      await page.keyboard.press("Escape")
      await frame(page)
      expect(await menuShown(page)).toBe(false)
      expect(await focused(page)).toBe("Actions")

      // A keyboard open enters the menu at once.
      await page.keyboard.press("Enter")
      await page.waitForFunction(() => document.activeElement?.textContent?.trim() === "Rename")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      // Pin keeps the menu open.
      expect(await menuShown(page)).toBe(true)
      await page.keyboard.press("Home")
      await page.keyboard.press("Enter")
      expect(await menuShown(page)).toBe(false)
      expect(await focused(page)).toBe("Actions")

      await trigger.click()
      await item(page, "Archive").click({ force: true })
      expect(await menuShown(page)).toBe(true)
      await item(page, "Delete").click()
      expect(await menuShown(page)).toBe(false)
      expect(page.url()).toContain("#deleted")
      await trigger.click()
      await page.mouse.click(700, 250)
      await frame(page)
      expect(await menuShown(page)).toBe(false)

      expect(await entries(page, "select:")).toEqual(["select:rename", "select:pin", "select:rename", "select:delete"].slice(1))
      expect(await entries(page, "menu:")).toEqual([
        "menu:true:trigger-press:mouse:click",
        "menu:false:escape-key:keyboard:keydown",
        "menu:true:trigger-press:keyboard:click",
        "menu:false:item-press:keyboard:click",
        "menu:true:trigger-press:mouse:click",
        "menu:false:item-press:mouse:click",
        "menu:true:trigger-press:mouse:click",
        "menu:false:outside-press:mouse:pointerdown",
      ])
      expect(errors).toEqual([])
    }, "/fixtures/native-menu")
  })

  test("the server's HTML opens it with no script, where a link navigates and a form's button submits", async () => {
    await withPage(async (page, errors) => {
      const trigger = page.getByRole("button", { name: "Actions" })
      const shown = () => page.locator('[data-slot="menu-content"]').evaluate((el) => el.matches(":popover-open"))
      await trigger.click()
      expect(await shown()).toBe(true)
      if (browserName === "chromium") {
        // The browser's own focusgroup: Tab enters it once, and the arrow keys move, past a disabled button.
        await page.keyboard.press("Tab")
        expect(await focused(page)).toBe("Rename")
        await page.keyboard.press("ArrowDown")
        expect(await focused(page)).toBe("Delete")
      }
      await page.keyboard.press("Escape")
      expect(await shown()).toBe(false)
      await trigger.click()
      await item(page, "Delete").click()
      expect(page.url()).toContain("#deleted")
      await item(page, "Rename").click()
      await page.waitForURL(/quantity=2&action=rename|action=rename&quantity=2/)
      expect(errors).toEqual([])
    }, "/static/native")
  })

  test("where the browser has no invoker commands, the trigger still closes the menu it opened", async () => {
    await withPage(async (page, errors) => {
      // As in such a browser: the button isn't the menu's to the platform, which dismisses the menu for the press.
      const trigger = page.getByRole("button", { name: "Actions" })
      await trigger.evaluate((el) => {
        el.removeAttribute("commandfor")
        el.removeAttribute("command")
      })
      await trigger.click()
      expect(await menuShown(page)).toBe(true)
      await trigger.click()
      await frame(page)
      expect(await menuShown(page)).toBe(false)
      expect(await entries(page, "menu:")).toEqual([
        "menu:true:trigger-press:mouse:click",
        "menu:false:trigger-press:mouse:click",
      ])
      expect(errors).toEqual([])
    }, "/fixtures/native-menu")
  })

  test("a controlled menu follows the app", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Open more" }).click()
      const shown = () => page.getByLabel("More menu").evaluate((el) => el.matches(":popover-open"))
      expect(await shown()).toBe(true)
      await item(page, "Second").click()
      expect(await shown()).toBe(false)
      expect(await entries(page, "controlled-menu:")).toEqual(["controlled-menu:false:item-press"])
      expect(errors).toEqual([])
    }, "/fixtures/native-menu")
  })
})

describe("more native parts", () => {
  test("typed inputs report typed values, and radios by another name report theirs", async () => {
    await withPage(async (page, errors) => {
      expect(await formData(page)).toMatchObject({ quantity: "2", due: "2026-12-07", at: "09:30", accent: "#ff8800", view: "week", stars: "2" })
      await page.getByRole("spinbutton", { name: "Quantity" }).fill("5")
      await page.getByRole("spinbutton", { name: "Quantity" }).fill("")
      await page.getByLabel("Due").fill("2027-01-02")
      await page.getByRole("textbox", { name: "Code" }).fill("123456")
      expect(await page.getByRole("textbox", { name: "Code" }).getAttribute("autocomplete")).toBe("one-time-code")
      await page.getByLabel("Upload", { exact: true }).setInputFiles([
        { name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("a") },
        { name: "b.txt", mimeType: "text/plain", buffer: Buffer.from("b") },
      ])
      await page.getByRole("radio", { name: "View month" }).click()
      await page.getByRole("radio", { name: "3 stars" }).click()
      expect(await page.getByRole("radio", { name: "3 stars" }).isChecked()).toBe(true)
      expect(await entries(page, "number:")).toEqual(["number:5:number", "number:null:object"])
      expect(await entries(page, "date:")).toEqual(["date:2027-01-02"])
      expect(await entries(page, "otp:")).toEqual(["otp:123456"])
      expect(await entries(page, "files:")).toEqual(["files:a.txt,b.txt"])
      expect(await entries(page, "segment:")).toEqual(["segment:month:item-press"])
      expect(await entries(page, "rating:")).toEqual(["rating:3:number"])
      expect(errors).toEqual([])
    }, "/fixtures/native-menu")
  })

  test("a progress and a meter say how far they are", async () => {
    await withPage(async (page, errors) => {
      const uploading = page.getByRole("progressbar", { name: "Uploading" })
      expect(await uploading.evaluate((el) => [el.localName, (el as HTMLProgressElement).value, (el as HTMLProgressElement).max])).toEqual(["progress", 3, 12])
      expect(await uploading.getAttribute("aria-valuetext")).toBe("3 of 12 files")
      expect(await page.getByRole("progressbar", { name: "Waiting" }).getAttribute("data-indeterminate")).toBe("")
      expect(await page.getByRole("progressbar", { name: "Waiting" }).evaluate((el) => (el as HTMLProgressElement).position)).toBe(-1)
      await page.getByRole("button", { name: "Finish upload" }).click()
      expect(await uploading.getAttribute("data-complete")).toBe("")
      const disk = page.getByRole("meter", { name: "Disk" })
      expect(await disk.evaluate((el) => [(el as HTMLMeterElement).value, (el as HTMLMeterElement).min, (el as HTMLMeterElement).max, (el as HTMLMeterElement).low])).toEqual([30, 10, 50, 20])
      expect(errors).toEqual([])
    }, "/fixtures/native-menu")
  })

  test("a drawer is a dialog from a side, and a hover card previews its link", async () => {
    await withPage(async (page, errors) => {
      await page.getByRole("button", { name: "Open drawer" }).click()
      const panel = page.locator('[data-slot="drawer-content"]')
      expect(await page.getByRole("dialog", { name: "Filters" }).count()).toBe(1)
      expect(await panel.getAttribute("data-side")).toBe("right")
      expect(await panel.evaluate((el) => el.matches(":modal"))).toBe(true)
      await page.getByRole("button", { name: "Close drawer" }).click()
      expect(await panel.evaluate((el) => (el as HTMLDialogElement).open)).toBe(false)

      const link = page.getByRole("link", { name: "Ada Lovelace" })
      const card = page.locator('[data-slot="hover-card-content"]')
      expect(await link.getAttribute("aria-describedby")).toBe(await card.getAttribute("id"))
      await link.hover()
      await page.waitForFunction(() => document.querySelector('[data-slot="hover-card-content"]')!.matches(":popover-open"))
      // The pointer can move onto the card and stay there.
      await card.hover()
      await page.waitForTimeout(200)
      expect(await card.evaluate((el) => el.matches(":popover-open"))).toBe(true)
      await page.mouse.move(700, 20)
      await page.waitForFunction(() => !document.querySelector('[data-slot="hover-card-content"]')!.matches(":popover-open"))
      expect(errors).toEqual([])
    }, "/fixtures/native-menu")
  })

  test("a field follows the browser's validation, and holds a server's error until the value changes", async () => {
    await withPage(async (page, errors) => {
      const email = page.getByRole("textbox", { name: "Email" })
      const error = page.getByTestId("email-error")
      const description = await page.getByText("We only send receipts.").getAttribute("id")
      expect(await email.getAttribute("aria-invalid")).toBe("false")
      expect(await email.getAttribute("aria-describedby")).toBe(description)
      // Not while first typing: once the field is left.
      await email.pressSequentially("ada")
      expect(await email.getAttribute("aria-invalid")).toBe("false")
      await email.blur()
      expect(await email.getAttribute("aria-invalid")).toBe("true")
      expect(await email.getAttribute("aria-describedby")).toBe(`${description} ${await error.getAttribute("id")}`)
      const message = await email.evaluate((el) => (el as HTMLInputElement).validationMessage)
      expect(message.length).toBeGreaterThan(0)
      expect(await error.textContent()).toBe(message)
      expect(await page.locator('[data-slot="field"]').first().getAttribute("data-invalid")).toBe("")
      await email.fill("ada@example.com")
      expect(await email.getAttribute("aria-invalid")).toBe("false")
      expect(await error.textContent()).toBe("")
      expect(await entries(page, "invalid:")).toEqual(["invalid:true", "invalid:false"])

      // The server's word, in the HTML, until the value changes. The input is also a native input part.
      const user = page.getByRole("textbox", { name: "User" })
      expect(await user.getAttribute("aria-invalid")).toBe("true")
      expect(await user.getAttribute("aria-describedby")).toBe(await page.getByTestId("user-error").getAttribute("id"))
      await user.blur()
      expect(await user.getAttribute("aria-invalid")).toBe("true")
      await user.fill("grace")
      expect(await user.getAttribute("aria-invalid")).toBe("false")
      expect(await entries(page, "user:")).toEqual(["user:grace"])
      // A submit shows what the user never touched.
      await user.fill("")
      await email.fill("")
      await page.getByRole("button", { name: "Sign up" }).click()
      expect(await email.getAttribute("aria-invalid")).toBe("true")
      expect(await user.getAttribute("aria-invalid")).toBe("true")
      expect(errors).toEqual([])
    }, "/fixtures/native-menu")
  })
})
