import { describe, expect, test } from "bun:test"
import type { RemixNode } from "remix/component"
import { renderToString } from "remix/component/server"
import * as color from "../../src/color.ts"
import * as date from "../../src/date.ts"
import { Field, FieldControl, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "../../src/field.tsx"
import { Input, InputClear, InputGroup } from "../../src/input.tsx"
import * as number from "../../src/number.ts"
import { formatShortcut, useShortcutHint } from "../../src/shortcuts.ts"
import * as textMatch from "../../src/text-match.ts"
import { Textarea } from "../../src/textarea.tsx"
import type { Handle } from "remix/component"

const html = (node: RemixNode) => renderToString(node)

const tag = (markup: string, slot: string) =>
  markup.match(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? ""

const attr = (opening: string, name: string) => opening.match(new RegExp(` ${name}="([^"]*)"`))?.[1]

describe("Field", () => {
  test("links its label, control and description", async () => {
    const markup = await html(
      <Field name="email">
        <FieldLabel>Email</FieldLabel>
        <Input type="email" required />
        <FieldDescription>We never share it.</FieldDescription>
      </Field>,
    )
    const input = tag(markup, "input")
    const label = tag(markup, "field-label")
    const description = tag(markup, "field-description")
    expect(attr(input, "name")).toBe("email")
    expect(attr(label, "for")).toBe(attr(input, "id"))
    expect(attr(input, "aria-labelledby")).toBe(attr(label, "id"))
    expect(attr(input, "aria-describedby")).toBe(attr(description, "id"))
    expect(input).toContain("required")
  })

  test("an author's id on the control wins", async () => {
    const markup = await html(
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input id="name" />
      </Field>,
    )
    expect(attr(tag(markup, "input"), "id")).toBe("name")
    // The label renders first, so it points at the field's id until the
    // browser binds the control; the forms browser test checks it follows.
  })

  test("FieldControl renders an input, and a disabled field disables it", async () => {
    const markup = await html(
      <Field name="code" disabled>
        <FieldLabel>Code</FieldLabel>
        <FieldControl />
      </Field>,
    )
    const control = tag(markup, "field-control")
    expect(control).toMatch(/^<input/)
    expect(attr(control, "name")).toBe("code")
    expect(control).toContain("disabled")
  })

  test("an error shows only for an invalid field", async () => {
    const valid = await html(
      <Field>
        <Input />
        <FieldError>Required</FieldError>
      </Field>,
    )
    expect(valid).not.toContain("Required")
    const invalid = await html(
      <Field invalid>
        <Input />
        <FieldError>Required</FieldError>
      </Field>,
    )
    expect(invalid).toContain("Required")
    expect(attr(tag(invalid, "input"), "aria-invalid")).toBe("true")
  })

  test("FieldSet, FieldLegend and FieldGroup render their elements", async () => {
    const markup = await html(
      <FieldSet>
        <FieldLegend>Address</FieldLegend>
        <FieldGroup>
          <Field>
            <FieldLabel>Street</FieldLabel>
            <Input />
          </Field>
        </FieldGroup>
      </FieldSet>,
    )
    expect(tag(markup, "field-set")).toMatch(/^<fieldset/)
    expect(tag(markup, "field-legend")).toMatch(/^<legend/)
    expect(markup).toContain('data-slot="field-group"')
  })

  test("parts outside a Field render plainly", async () => {
    const markup = await html(
      <div>
        <FieldLabel>Alone</FieldLabel>
        <FieldDescription>Text</FieldDescription>
        <FieldError match>Shown</FieldError>
      </div>,
    )
    expect(markup).toContain("Alone")
    expect(markup).toContain("Shown")
  })
})

describe("Input and Textarea", () => {
  test("an uncontrolled Input renders its default value and filled state", async () => {
    const markup = await html(<Input defaultValue="Ada" aria-label="Name" />)
    const input = tag(markup, "input")
    expect(attr(input, "value")).toBe("Ada")
    expect(input).toContain("data-filled")
  })

  test("an empty Input renders no value", async () => {
    const input = tag(await html(<Input aria-label="Name" />), "input")
    expect(input).not.toContain("value=")
    expect(input).not.toContain("data-filled")
  })

  test("InputGroup renders its group; InputClear waits for the browser to see a value", async () => {
    const markup = await html(
      <InputGroup>
        <Input aria-label="Search" defaultValue="query" />
        <InputClear aria-label="Clear" />
      </InputGroup>,
    )
    expect(markup).toContain('data-slot="input-group"')
    expect(markup).toContain('data-slot="input"')
  })

  test("Textarea renders its default value as content", async () => {
    const markup = await html(<Textarea defaultValue="Hello" aria-label="Bio" />)
    expect(markup).toMatch(/<textarea[^>]*data-slot="textarea"[^>]*>Hello<\/textarea>/)
  })
})

describe("helpers", () => {
  test("re-exported helpers come from @ui-sdk/core", () => {
    expect(typeof color.parseColor).toBe("function")
    expect(typeof date.addDays).toBe("function")
    expect(number.clamp(5, 0, 3)).toBe(3)
    expect(typeof textMatch.fuzzyScore).toBe("function")
  })

  test("useShortcutHint renders a shortcut's text on a server", async () => {
    function Hint(handle: Handle) {
      const hint = useShortcutHint(handle, "Mod+K")
      return () => <kbd aria-keyshortcuts={hint.ariaKeyshortcuts}>{hint.text}</kbd>
    }
    const markup = await html(<Hint />)
    expect(markup).toContain(`>${formatShortcut("Mod+K", false)}</kbd>`)
    expect(markup).toContain('aria-keyshortcuts="')
  })
})

describe("mergeProps", () => {
  test("joins classes, merges styles and mixins, and skips undefined", async () => {
    const { mergeProps } = await import("../../src/primitive.tsx")
    const a = { id: "a", class: "one", style: "color: red", mix: "m1", title: "kept" }
    const b = { class: "two", style: { margin: "0" }, mix: ["m2"], title: undefined, id: "b" }
    expect(mergeProps(a, b)).toEqual({
      id: "b",
      class: "one two",
      style: { color: "red", margin: "0" },
      mix: ["m1", "m2"],
      title: "kept",
    })
  })
})

describe("editable inputs", () => {
  test("NumberInputControl takes a state-function class and a render prop", async () => {
    const { NumberInput, NumberInputControl, NumberInputGroup } = await import("../../src/number-input.tsx")
    const markup = await html(
      <NumberInput defaultValue={3}>
        <NumberInputGroup>
          <NumberInputControl aria-label="Count" class={(state) => (state.value === 3 ? "is-three" : "other")} />
        </NumberInputGroup>
      </NumberInput>,
    )
    const control = tag(markup, "number-input-control")
    expect(attr(control, "class")).toBe("is-three")
    expect(attr(control, "value")).toBe("3")

    const rendered = await html(
      <NumberInput defaultValue={5}>
        <NumberInputControl aria-label="Count" render={(props) => <input {...props} data-custom="" />} />
      </NumberInput>,
    )
    expect(tag(rendered, "number-input-control")).toContain("data-custom")
  })
})

describe("the package's root entry", () => {
  test("re-exports the components of every entry, like @ui-sdk/vue", async () => {
    const root = await import("../../src/index.ts")
    for (const entry of ["select", "dialog", "field", "menu", "date-picker", "primitive"]) {
      const file = (await Bun.file(new URL(`../../package.json`, import.meta.url)).json()).exports[`./${entry}`]
      const module = await import(new URL(`../../${file}`, import.meta.url).href)
      for (const name of Object.keys(module)) {
        expect((root as Record<string, unknown>)[name]).toBe(module[name])
      }
    }
  })
})
