import { controlController, nativeControl, pressed, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** A native checkbox's value: checked, not, or neither yet. @stable */
export type CheckedState = boolean | "indeterminate"

/** Why a native checkbox changed: it was pressed, its form was reset, or a controller or an `api` call set it. @stable */
export type CheckboxCheckedChangeReason = "press" | "reset" | "imperative"

/**
 * The options a native checkbox takes: `value` is whether it's checked, and
 * `"indeterminate"` shows it as neither, which only script can.
 * @stable
 */
export type CheckboxOptions = ControlOptions<CheckedState, CheckboxCheckedChangeReason>

/** Reads and sets a native checkbox from outside it. @stable */
export type CheckboxController = ControlController<CheckedState>

/** Creates a controller for a native checkbox. @stable */
export const createCheckboxController = (): CheckboxController => controlController<CheckedState>()

const box = (el: HTMLElement) => el as HTMLInputElement

const checkboxPrimitive = nativeControl<CheckedState, "press">({
  name: "checkbox",
  tag: "input",
  empty: false,
  event: "click",
  read: (el) => (box(el).indeterminate ? "indeterminate" : box(el).checked),
  write(el, value) {
    box(el).indeterminate = value === "indeterminate"
    box(el).checked = value === true
  },
  cause: pressed("press"),
  attrs: (value) => ({ type: "checkbox", checked: value === true ? "" : undefined }),
})

/**
 * The native checkbox: an `<input type="checkbox">`, which a label, a form
 * and the keyboard already know. `checkbox.Context` reports and controls
 * whether it's checked, the part is a mixin on the input you write, and
 * changes are DOM events.
 * @stable
 */
export const checkbox = createMixins(checkboxPrimitive)

/** An `<input type="checkbox">`. Its `name`, `required` and `disabled` are the element's own. @stable */
export const Checkbox = createParts(checkbox, { root: "input" }).Root
