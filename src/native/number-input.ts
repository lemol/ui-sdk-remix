import { controlController, nativeControl, typed, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why its value changed: someone changed it, its form was reset, or a controller or an `api` call set it. @stable */
export type NumberInputValueChangeReason = "input-change" | "reset" | "imperative"
/** The options it takes. @stable */
export type NumberInputOptions = ControlOptions<number | null, NumberInputValueChangeReason>
/** Reads and sets it from outside. @stable */
export type NumberInputController = ControlController<number | null>
/** Creates a controller for it. @stable */
export const createNumberInputController = (): NumberInputController => controlController<number | null>()

const field = (el: HTMLElement) => el as HTMLInputElement

/**
 * The native number input: an `<input type="number">`, with the browser's own
 * stepping, `min`, `max`, `step` and validation. Its value is a number, or
 * `null` while it's empty or not one. `numberInput.Context` reports and
 * controls it, and the part is a mixin on the input you write.
 * @stable
 */
export const numberInput = createMixins(
  nativeControl<number | null, "input-change">({
    name: "number-input",
    tag: "input",
    empty: null,
    event: "input",
    read: (el) => (Number.isNaN(field(el).valueAsNumber) ? null : field(el).valueAsNumber),
    write: (el, value) => void (field(el).value = value === null ? "" : String(value)),
    cause: typed,
    attrs: (value, given) => ({ type: "number", inputmode: "decimal", value: given && value !== null ? String(value) : undefined }),
  }),
)

/** An `<input type="number">`. @stable */
export const NumberInput = createParts(numberInput, { root: "input" }).Root
