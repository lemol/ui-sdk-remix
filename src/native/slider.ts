import { controlController, nativeControl, slid, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/**
 * Why a native slider's value changed: a key stepped it, the pointer dragged
 * it, assistive technology adjusted it, its form was reset, or a controller
 * or an `api` call set it.
 * @stable
 */
export type SliderValueChangeReason = "step-key" | "drag" | "accessibility-adjust" | "reset" | "imperative"

/** The options a native slider takes. Its `min`, `max` and `step` are the element's own. @stable */
export type SliderOptions = ControlOptions<number, SliderValueChangeReason>

/** Reads and sets a native slider from outside it. @stable */
export type SliderController = ControlController<number>

/** Creates a controller for a native slider. @stable */
export const createSliderController = (): SliderController => controlController<number>()

const sliderPrimitive = nativeControl<number, "step-key" | "drag" | "accessibility-adjust">({
  name: "slider",
  tag: "input",
  empty: 0,
  event: "input",
  read: (el) => (el as HTMLInputElement).valueAsNumber,
  write: (el, value) => void ((el as HTMLInputElement).value = String(value)),
  cause: slid,
  attrs: (value, given) => ({ type: "range", value: given ? String(value) : undefined }),
})

/**
 * The native slider: an `<input type="range">`, with the browser's own
 * dragging, keys and form value. `slider.Context` reports and controls its
 * value, the part is a mixin on the input you write, and changes are DOM events.
 * @stable
 */
export const slider = createMixins(sliderPrimitive)

/** An `<input type="range">`. @stable */
export const Slider = createParts(slider, { root: "input" }).Root
