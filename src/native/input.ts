import { controlController, nativeControl, typed, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why a native input's value changed: someone typed, its form was reset, or a controller or an `api` call set it. @stable */
export type InputValueChangeReason = "input-change" | "reset" | "imperative"

/** The options a native input or textarea takes. @stable */
export type InputOptions = ControlOptions<string, InputValueChangeReason>

/** Reads and sets a native input or textarea from outside it. @stable */
export type InputController = ControlController<string>

/** Creates a controller for a native input or textarea. @stable */
export const createInputController = (): InputController => controlController<string>()

const text = (tag: "input" | "textarea") =>
  nativeControl<string, "input-change">({
    name: tag,
    tag,
    empty: "",
    event: "input",
    read: (el) => (el as HTMLInputElement).value,
    write: (el, value) => void ((el as HTMLInputElement).value = value),
    cause: typed,
    // What it starts with, in the HTML: a form reset returns to it.
    attrs: (value, given) => ({ value: given ? value : undefined }),
  })

/**
 * The native input: an `<input>` with its own typing, validation, autofill
 * and form value. `input.Context` reports and controls its value, the part is
 * a mixin on the input you write, and changes are DOM events.
 * @stable
 */
export const input = createMixins(text("input"))

/** The native textarea, like `input`. It grows with its content with `field-sizing: content` in CSS. @stable */
export const textarea = createMixins(text("textarea"))

/** An `<input>`. Its `type`, `name`, `required` and `pattern` are the element's own. @stable */
export const Input = createParts(input, { root: "input" }).Root
/** A `<textarea>`. @stable */
export const Textarea = createParts(textarea, { root: "textarea" }).Root
