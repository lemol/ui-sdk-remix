import { controlController, nativeControl, pressed, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why a native switch changed: it was pressed, its form was reset, or a controller or an `api` call set it. @stable */
export type SwitchCheckedChangeReason = "press" | "reset" | "imperative"

/** The options a native switch takes: `value` is whether it's on. @stable */
export type SwitchOptions = ControlOptions<boolean, SwitchCheckedChangeReason>

/** Reads and sets a native switch from outside it. @stable */
export type SwitchController = ControlController<boolean>

/** Creates a controller for a native switch. @stable */
export const createSwitchController = (): SwitchController => controlController<boolean>()

const switchPrimitive = nativeControl<boolean, "press">({
  name: "switch",
  tag: "input",
  role: "switch",
  empty: false,
  event: "click",
  read: (el) => (el as HTMLInputElement).checked,
  write: (el, value) => void ((el as HTMLInputElement).checked = value),
  cause: pressed("press"),
  attrs: (value) => ({ type: "checkbox", checked: value ? "" : undefined }),
})

/**
 * The native switch: an `<input type="checkbox" role="switch">`, which a
 * label, a form and the keyboard already know. `switchControl.Context`
 * reports and controls whether it's on, the part is a mixin on the input you
 * write, and changes are DOM events. Style its track and thumb on the input,
 * with `appearance: none` and `:checked`.
 * @stable
 */
export const switchControl = createMixins(switchPrimitive)

/** An `<input type="checkbox" role="switch">`. @stable */
export const Switch = createParts(switchControl, { root: "input" }).Root
