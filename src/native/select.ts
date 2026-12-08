import { controlController, nativeControl, typed, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why a native select's value changed: an option was picked, its form was reset, or a controller or an `api` call set it. @stable */
export type SelectValueChangeReason = "input-change" | "reset" | "imperative"

/** The options a native select takes: `value` is its picked option's value, or the picked ones' with `multiple`. @stable */
export type SelectOptions = ControlOptions<string | string[], SelectValueChangeReason>

/** Reads and sets a native select from outside it. @stable */
export type SelectController = ControlController<string | string[]>

/** Creates a controller for a native select. @stable */
export const createSelectController = (): SelectController => controlController<string | string[]>()

const list = (el: HTMLElement) => el as HTMLSelectElement

const selectPrimitive = nativeControl<string | string[], "input-change">({
  name: "select",
  tag: "select",
  empty: "",
  event: "change",
  read: (el) => (list(el).multiple ? [...list(el).selectedOptions].map((option) => option.value) : list(el).value),
  write(el, value) {
    if (Array.isArray(value)) {
      for (const option of list(el).options) {
        option.selected = value.includes(option.value)
      }
    } else {
      list(el).value = value
    }
  },
  cause: typed,
})

/**
 * The native select: a `<select>` and its `<option>`s, with the browser's own
 * picker, typeahead and form value. `select.Context` reports and controls its
 * value, the part is a mixin on the select you write, and changes are DOM
 * events. With no script it starts on the option written `selected`; style
 * the picker itself with `appearance: base-select` where a browser has it.
 * @stable
 */
export const select = createMixins(selectPrimitive)

/** A `<select>`, around the `<option>`s you write. @stable */
export const Select = createParts(select, { root: "select" }).Root
