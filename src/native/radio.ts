import { controlController, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { nativeRadios } from "../internal/native-radios.ts"
import { createMixins, createParts } from "../primitive.tsx"

/**
 * Why a native radio group's value changed: a radio was pressed, an arrow key
 * moved to it, its form was reset, or a controller or an `api` call set it.
 * @stable
 */
export type RadioGroupValueChangeReason = "item-press" | "list-navigation" | "reset" | "imperative"

/** The options a native radio group takes: `value` is its checked radio's value, or `null`. @stable */
export type RadioGroupOptions = ControlOptions<string | null, RadioGroupValueChangeReason>

/** Reads and sets a native radio group from outside it. @stable */
export type RadioGroupController = ControlController<string | null>

/** Creates a controller for a native radio group. @stable */
export const createRadioGroupController = (): RadioGroupController => controlController<string | null>()

const radioGroupPrimitive = nativeRadios<string>("radio-group", false)

/**
 * The native radio group: a `<fieldset>` around `<input type="radio">`s that
 * share a `name`, with the browser's own arrow keys and form value.
 * `radioGroup.Context` reports and controls the checked radio's value, the
 * part is a mixin on the fieldset you write, and changes are DOM events.
 * With no script it starts on the radio written `checked`.
 * @stable
 */
export const radioGroup = createMixins(radioGroupPrimitive)

/** A `<fieldset>`, around the radios you write. @stable */
export const RadioGroup = createParts(radioGroup, { root: "fieldset" }).Root
