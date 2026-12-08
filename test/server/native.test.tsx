import { describe, expect, test } from "bun:test"
import type { RemixNode } from "remix/component"
import { renderToString } from "remix/component/server"
import { accordion } from "../../src/native/accordion.ts"
import { Button } from "../../src/native/button.ts"
import { Checkbox } from "../../src/native/checkbox.ts"
import { collapsible } from "../../src/native/collapsible.ts"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger, dialog } from "../../src/native/dialog.ts"
import { ColorPicker } from "../../src/native/color-picker.ts"
import { DateInput } from "../../src/native/date-input.ts"
import { DrawerContent, Drawer } from "../../src/native/drawer.ts"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "../../src/native/field.ts"
import { FileInput } from "../../src/native/file-input.ts"
import { hoverCard } from "../../src/native/hover-card.ts"
import { Input, Textarea } from "../../src/native/input.ts"
import { menu } from "../../src/native/menu.ts"
import { Meter } from "../../src/native/meter.ts"
import { NumberInput } from "../../src/native/number-input.ts"
import { OTPInput } from "../../src/native/otp-input.ts"
import { Progress } from "../../src/native/progress.ts"
import { TimeInput } from "../../src/native/time-input.ts"
import { popover } from "../../src/native/popover.ts"
import { Slider } from "../../src/native/slider.ts"
import { Switch } from "../../src/native/switch.ts"
import { tooltip } from "../../src/native/tooltip.ts"

const html = (node: RemixNode) => renderToString(node)

const tag = (markup: string, slot: string, nth = 0) =>
  [...markup.matchAll(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"[^>]*>`, "g"))][nth]?.[0] ?? ""

const attr = (opening: string, name: string) => opening.match(new RegExp(` ${name}="([^"]*)"`))?.[1]

const has = (opening: string, name: string) => new RegExp(` ${name}(=|>| |/)`).test(opening)

/**
 * A native part's HTML has to work as it is: what opens and closes it is
 * declared, and nothing in it says a state the browser changes on its own.
 */
describe("native parts on the server", () => {
  test("a dialog's trigger and close invoke it by id, with commands", async () => {
    const markup = await html(
      <dialog.Context>
        <button mix={dialog.trigger()}>Open</button>
        <dialog mix={dialog.content()}>
          <h2 mix={dialog.title()}>Title</h2>
          <button mix={dialog.close({ value: "done" })}>Done</button>
        </dialog>
      </dialog.Context>,
    )
    const trigger = tag(markup, "dialog-trigger")
    const content = tag(markup, "dialog-content")
    const close = tag(markup, "dialog-close")
    expect(content.startsWith("<dialog ")).toBe(true)
    expect(attr(trigger, "commandfor")).toBe(attr(content, "id"))
    expect(attr(trigger, "command")).toBe("show-modal")
    expect(attr(trigger, "type")).toBe("button")
    expect(attr(close, "commandfor")).toBe(attr(content, "id"))
    expect(attr(close, "command")).toBe("close")
    expect(attr(close, "value")).toBe("done")
    expect(attr(content, "closedby")).toBe("any")
    expect(attr(content, "aria-labelledby")).toBe(attr(tag(markup, "dialog-title"), "id"))
    // The browser opens it with no script: the HTML can't say whether it's open.
    for (const opening of [trigger, content]) {
      expect(has(opening, "data-open") || has(opening, "data-closed") || has(opening, "aria-expanded")).toBe(false)
    }
    expect(has(content, "role")).toBe(false)
  })

  test("references follow an id the app gives the dialog, and an app's own reference wins", async () => {
    const markup = await html(
      <dialog.Context>
        <button commandfor="settings" mix={dialog.trigger()}>
          Open
        </button>
        <dialog id="settings" mix={dialog.content()}>
          <button mix={dialog.close()}>Done</button>
        </dialog>
      </dialog.Context>,
    )
    expect(attr(tag(markup, "dialog-trigger"), "commandfor")).toBe("settings")
    expect(attr(tag(markup, "dialog-close"), "commandfor")).toBe("settings")
    expect(markup.match(/ id="/g)?.length).toBe(1)
  })

  test("an alert dialog only closes from its own buttons", async () => {
    const markup = await html(
      <AlertDialog>
        <AlertDialogTrigger>Delete</AlertDialogTrigger>
        <AlertDialogContent>Sure?</AlertDialogContent>
      </AlertDialog>,
    )
    const content = tag(markup, "alert-dialog-content")
    expect(attr(content, "role")).toBe("alertdialog")
    expect(attr(content, "closedby")).toBe("closerequest")
  })

  test("a popover is named by its trigger and placed against it in CSS", async () => {
    const markup = await html(
      <popover.Context>
        <button mix={popover.trigger()}>Open</button>
        <div mix={popover.content({ side: "top", align: "end", sideOffset: 8, alignOffset: 2 })}>
          <button mix={popover.close()}>Close</button>
        </div>
      </popover.Context>,
    )
    const trigger = tag(markup, "popover-trigger")
    const content = tag(markup, "popover-content")
    const close = tag(markup, "popover-close")
    expect(attr(trigger, "popovertarget")).toBe(attr(content, "id"))
    expect(attr(content, "popover")).toBe("auto")
    expect(attr(close, "popovertargetaction")).toBe("hide")
    const name = attr(trigger, "style")?.match(/anchor-name:\s*(--[\w-]+)/)?.[1]
    expect(name).toBeDefined()
    const style = attr(content, "style") ?? ""
    expect(style).toContain(`position-anchor:${name}`)
    expect(style).toContain("position-area:block-start span-inline-start")
    expect(style).toContain("position-try-fallbacks:flip-block, flip-inline, flip-block flip-inline")
    expect(style).toContain("margin-block-end:8px")
    expect(style).toContain("margin-inline-end:2px")
    expect(has(trigger, "aria-expanded")).toBe(false)
  })

  test("a popover that isn't dismissible is manual", async () => {
    const markup = await html(
      <popover.Context dismissible={false}>
        <div mix={popover.content()} />
      </popover.Context>,
    )
    expect(attr(tag(markup, "popover-content"), "popover")).toBe("manual")
  })

  test("a tooltip is a hint its trigger shows interest in, with its delays in CSS", async () => {
    const markup = await html(
      <tooltip.Context delay={200} closeDelay={50}>
        <button mix={tooltip.trigger()}>Save</button>
        <div mix={tooltip.content()}>Saves it</div>
      </tooltip.Context>,
    )
    const trigger = tag(markup, "tooltip-trigger")
    const content = tag(markup, "tooltip-content")
    expect(attr(trigger, "interestfor")).toBe(attr(content, "id"))
    expect(attr(trigger, "aria-describedby")).toBe(attr(content, "id"))
    expect(attr(trigger, "style")).toContain("interest-delay-start:200ms")
    expect(attr(trigger, "style")).toContain("interest-delay-end:50ms")
    expect(attr(content, "popover")).toBe("hint")
    expect(attr(content, "role")).toBe("tooltip")
    expect(attr(content, "style")).toContain("position-area:block-start")
    expect(has(trigger, "aria-expanded")).toBe(false)
  })

  test("a collapsible is a details, open in the HTML when it starts open", async () => {
    const markup = await html(
      <collapsible.Context defaultOpen>
        <details mix={collapsible.root()}>
          <summary mix={collapsible.trigger()}>More</summary>
          <div mix={collapsible.panel()}>Content</div>
        </details>
      </collapsible.Context>,
    )
    expect(has(tag(markup, "collapsible"), "open")).toBe(true)
    const closed = await html(
      <collapsible.Context disabled>
        <details mix={collapsible.root()}>
          <summary mix={collapsible.trigger()}>More</summary>
        </details>
      </collapsible.Context>,
    )
    expect(has(tag(closed, "collapsible"), "open")).toBe(false)
    expect(attr(tag(closed, "collapsible-trigger"), "tabindex")).toBe("-1")
    expect(attr(tag(closed, "collapsible-trigger"), "aria-disabled")).toBe("true")
  })

  test("an accordion's items share a name unless several can open", async () => {
    const items = (multiple: boolean) =>
      html(
        <accordion.Context multiple={multiple} defaultValue={["b"]}>
          <div mix={accordion.root()}>
            {["a", "b"].map((value) => (
              <accordion.ItemContext key={value} value={value}>
                <details mix={accordion.item()}>
                  <summary mix={accordion.trigger()}>{value}</summary>
                  <div mix={accordion.panel()}>Panel</div>
                </details>
              </accordion.ItemContext>
            ))}
          </div>
        </accordion.Context>,
      )
    const single = await items(false)
    expect(attr(tag(single, "accordion-item", 0), "name")).toBeDefined()
    expect(attr(tag(single, "accordion-item", 0), "name")).toBe(attr(tag(single, "accordion-item", 1), "name"))
    expect(has(tag(single, "accordion-item", 0), "open")).toBe(false)
    expect(has(tag(single, "accordion-item", 1), "open")).toBe(true)
    expect(has(tag(await items(true), "accordion-item", 0), "name")).toBe(false)
  })

  test("form controls render the element and the value it starts with", async () => {
    const markup = await html(
      <form>
        <Checkbox name="agree" defaultValue={true} />
        <Checkbox name="later" />
        <Switch name="alerts" />
        <Input name="name" defaultValue="Ada" />
        <Input name="bare" />
        <Textarea name="notes" defaultValue="first" />
        <Slider name="volume" defaultValue={30} />
        <Button type="submit">Send</Button>
        <Button>Plain</Button>
      </form>,
    )
    expect(attr(tag(markup, "checkbox", 0), "type")).toBe("checkbox")
    expect(has(tag(markup, "checkbox", 0), "checked")).toBe(true)
    expect(has(tag(markup, "checkbox", 1), "checked")).toBe(false)
    expect(attr(tag(markup, "switch"), "role")).toBe("switch")
    expect(attr(tag(markup, "input", 0), "value")).toBe("Ada")
    expect(has(tag(markup, "input", 1), "value")).toBe(false)
    expect(markup).toContain(">first</textarea>")
    expect(attr(tag(markup, "slider"), "type")).toBe("range")
    expect(attr(tag(markup, "slider"), "value")).toBe("30")
    // The app's own `type` wins: a button in a form can submit it.
    expect(attr(tag(markup, "button", 0), "type")).toBe("submit")
    expect(attr(tag(markup, "button", 1), "type")).toBe("button")
  })

  test("a menu's trigger toggles its popover with a command, around a focusgroup", async () => {
    const markup = await html(
      <menu.Context>
        <button mix={menu.trigger()}>Actions</button>
        <div mix={menu.content()}>
          <div mix={menu.items()}>
            <button mix={menu.item()}>Rename</button>
            <button mix={menu.item({ disabled: true })}>Archive</button>
          </div>
        </div>
      </menu.Context>,
    )
    const trigger = tag(markup, "menu-trigger")
    const content = tag(markup, "menu-content")
    const items = tag(markup, "menu-items")
    expect(attr(trigger, "commandfor")).toBe(attr(content, "id"))
    expect(attr(trigger, "command")).toBe("toggle-popover")
    expect(attr(trigger, "aria-haspopup")).toBe("menu")
    expect(has(trigger, "popovertarget")).toBe(false)
    expect(attr(content, "popover")).toBe("auto")
    expect(attr(content, "style")).toContain("position-area:block-end span-inline-end")
    expect(attr(items, "focusgroup")).toBe("menu nomemory")
    expect(attr(items, "aria-labelledby")).toBe(attr(trigger, "id"))
    // The browser infers the menu roles from the focusgroup: written out, they'd stop it.
    expect(markup.includes("role=")).toBe(false)
    expect(has(tag(markup, "menu-item", 0), "type")).toBe(false)
    expect(has(tag(markup, "menu-item", 1), "disabled")).toBe(true)
    expect(has(trigger, "aria-expanded")).toBe(false)
  })

  test("a hover card is a hint its link describes itself with", async () => {
    const markup = await html(
      <hoverCard.Context>
        <a href="/ada" mix={hoverCard.trigger()}>
          Ada
        </a>
        <div mix={hoverCard.content()}>About Ada</div>
      </hoverCard.Context>,
    )
    const trigger = tag(markup, "hover-card-trigger")
    const content = tag(markup, "hover-card-content")
    expect(attr(trigger, "interestfor")).toBe(attr(content, "id"))
    expect(attr(trigger, "aria-describedby")).toBe(attr(content, "id"))
    expect(attr(trigger, "style")).toContain("interest-delay-end:300ms")
    expect(attr(content, "popover")).toBe("hint")
    expect(attr(content, "role")).toBe("tooltip")
    expect(has(trigger, "aria-haspopup") || has(trigger, "aria-expanded")).toBe(false)
  })

  test("a drawer is a dialog that says its side, and typed inputs and gauges are their elements", async () => {
    const markup = await html(
      <form>
        <Drawer>
          <DrawerContent>Panel</DrawerContent>
        </Drawer>
        <NumberInput defaultValue={2} />
        <DateInput defaultValue="2026-12-07" />
        <TimeInput />
        <ColorPicker defaultValue="#ff8800" />
        <OTPInput />
        <FileInput />
        <Progress value={3} max={12} format={(value) => `${value} of 12`} />
        <Progress />
        <Meter value={30} min={10} max={50} />
      </form>,
    )
    expect(tag(markup, "drawer-content").startsWith("<dialog ")).toBe(true)
    expect(attr(tag(markup, "drawer-content"), "data-side")).toBe("bottom")
    expect(attr(tag(markup, "number-input"), "type")).toBe("number")
    expect(attr(tag(markup, "number-input"), "value")).toBe("2")
    expect(attr(tag(markup, "date-input"), "type")).toBe("date")
    expect(attr(tag(markup, "date-input"), "value")).toBe("2026-12-07")
    expect(attr(tag(markup, "time-input"), "type")).toBe("time")
    expect(attr(tag(markup, "color-picker"), "value")).toBe("#ff8800")
    expect(attr(tag(markup, "otp-input"), "autocomplete")).toBe("one-time-code")
    expect(attr(tag(markup, "file-input"), "type")).toBe("file")
    const first = tag(markup, "progress", 0)
    expect(first.startsWith("<progress ")).toBe(true)
    expect([attr(first, "value"), attr(first, "max"), attr(first, "aria-valuetext")]).toEqual(["3", "12", "3 of 12"])
    expect(has(tag(markup, "progress", 1), "value")).toBe(false)
    expect(has(tag(markup, "progress", 1), "data-indeterminate")).toBe(true)
    const disk = tag(markup, "meter")
    expect([attr(disk, "value"), attr(disk, "min"), attr(disk, "max")]).toEqual(["30", "10", "50"])
  })

  test("a field names and describes its control, and says a server's error from the HTML on", async () => {
    const markup = await html(
      <form>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <FieldControl type="email" required />
          <FieldDescription>Help</FieldDescription>
          <FieldError />
        </Field>
        <Field error="Taken">
          <FieldControl />
          <FieldError>Taken</FieldError>
        </Field>
      </form>,
    )
    const control = tag(markup, "field-control", 0)
    expect(attr(tag(markup, "field-label"), "for")).toBe(attr(control, "id"))
    expect(attr(control, "type")).toBe("email")
    expect(attr(control, "aria-invalid")).toBe("false")
    expect(attr(control, "aria-describedby")).toBe(attr(tag(markup, "field-description"), "id"))
    const taken = tag(markup, "field-control", 1)
    expect(attr(taken, "aria-invalid")).toBe("true")
    expect(attr(taken, "aria-describedby")).toContain(attr(tag(markup, "field-error", 1), "id")!)
    expect(has(tag(markup, "field", 1), "data-invalid")).toBe(true)
  })
})
