import { controlController, nativeControl, typed, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why its value changed: someone changed it, its form was reset, or a controller or an `api` call set it. @stable */
export type DateInputValueChangeReason = "input-change" | "reset" | "imperative"
/** The options it takes. @stable */
export type DateInputOptions = ControlOptions<string, DateInputValueChangeReason>
/** Reads and sets it from outside. @stable */
export type DateInputController = ControlController<string>
/** Creates a controller for it. @stable */
export const createDateInputController = (): DateInputController => controlController<string>()

const field = (el: HTMLElement) => el as HTMLInputElement

/**
 * The native date input: an `<input type="date">`, with the browser's own
 * segments, calendar, locale, `min` and `max`. Its value is the date as
 * `YYYY-MM-DD`, or `""`. `dateInput.Context` reports and controls it, and the
 * part is a mixin on the input you write. Write `type="datetime-local"`,
 * `"month"` or `"week"` on it for those.
 * @stable
 */
export const dateInput = createMixins(
  nativeControl<string, "input-change">({
    name: "date-input",
    tag: "input",
    empty: "",
    event: "input",
    read: (el) => field(el).value,
    write: (el, value) => void (field(el).value = value),
    cause: typed,
    attrs: (value, given) => ({ type: "date", value: given ? value : undefined }),
  }),
)

/** An `<input type="date">`. @stable */
export const DateInput = createParts(dateInput, { root: "input" }).Root
