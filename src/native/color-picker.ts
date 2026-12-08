import { controlController, nativeControl, typed, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why its value changed: someone changed it, its form was reset, or a controller or an `api` call set it. @stable */
export type ColorPickerValueChangeReason = "input-change" | "reset" | "imperative"
/** The options it takes. @stable */
export type ColorPickerOptions = ControlOptions<string, ColorPickerValueChangeReason>
/** Reads and sets it from outside. @stable */
export type ColorPickerController = ControlController<string>
/** Creates a controller for it. @stable */
export const createColorPickerController = (): ColorPickerController => controlController<string>()

const field = (el: HTMLElement) => el as HTMLInputElement

/**
 * The native color picker: an `<input type="color">`, which opens the
 * browser's or the system's own picker, eyedropper included. Its value is the
 * color as `#rrggbb`. `colorPicker.Context` reports and controls it, and the
 * part is a mixin on the input you write.
 * @stable
 */
export const colorPicker = createMixins(
  nativeControl<string, "input-change">({
    name: "color-picker",
    tag: "input",
    empty: "#000000",
    event: "input",
    read: (el) => field(el).value,
    write: (el, value) => void (field(el).value = value),
    cause: typed,
    attrs: (value, given) => ({ type: "color", value: given ? value : undefined }),
  }),
)

/** An `<input type="color">`. @stable */
export const ColorPicker = createParts(colorPicker, { root: "input" }).Root
