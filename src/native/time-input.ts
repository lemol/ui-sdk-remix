import { controlController, nativeControl, typed, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why its value changed: someone changed it, its form was reset, or a controller or an `api` call set it. @stable */
export type TimeInputValueChangeReason = "input-change" | "reset" | "imperative"
/** The options it takes. @stable */
export type TimeInputOptions = ControlOptions<string, TimeInputValueChangeReason>
/** Reads and sets it from outside. @stable */
export type TimeInputController = ControlController<string>
/** Creates a controller for it. @stable */
export const createTimeInputController = (): TimeInputController => controlController<string>()

const field = (el: HTMLElement) => el as HTMLInputElement

/**
 * The native time input: an `<input type="time">`, with the browser's own
 * segments, picker and locale. Its value is the time as `HH:MM`, or `""`.
 * `timeInput.Context` reports and controls it, and the part is a mixin on the
 * input you write.
 * @stable
 */
export const timeInput = createMixins(
  nativeControl<string, "input-change">({
    name: "time-input",
    tag: "input",
    empty: "",
    event: "input",
    read: (el) => field(el).value,
    write: (el, value) => void (field(el).value = value),
    cause: typed,
    attrs: (value, given) => ({ type: "time", value: given ? value : undefined }),
  }),
)

/** An `<input type="time">`. @stable */
export const TimeInput = createParts(timeInput, { root: "input" }).Root
