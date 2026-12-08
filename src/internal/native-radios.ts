/**
 * A group of `<input type="radio">`s that share a `name`, inside a
 * `<fieldset>`: the browser's own arrow keys and form value. The radio group,
 * the segmented control and the rating are this, with another look.
 */
import { nativeControl } from "./native-control.ts"
import { lastInput } from "./native-input.ts"

const radios = (el: HTMLElement) => [...el.querySelectorAll<HTMLInputElement>("input[type=radio]")]

/** Why a group of radios changed: one was pressed, or an arrow key moved to it. */
export type RadiosReason = "item-press" | "list-navigation"

/** A radios primitive whose value is the checked radio's, as text or as a number. */
export function nativeRadios<Value extends string | number>(name: string, numeric: boolean) {
  const valueOf = (radio: HTMLInputElement) => (numeric ? Number(radio.value) : radio.value) as Value
  return nativeControl<Value | null, RadiosReason>({
    name,
    tag: "fieldset",
    empty: null,
    // The arrow keys move the checked radio with a click of their own.
    event: "click",
    mine: (event) => event.target instanceof HTMLInputElement && event.target.type === "radio",
    read(el) {
      const checked = radios(el).find((radio) => radio.checked)
      return checked ? valueOf(checked) : null
    },
    write(el, value) {
      for (const radio of radios(el)) {
        radio.checked = valueOf(radio) === value
      }
    },
    cause(event) {
      // An arrow key checks the next radio and clicks it, with no pointer behind the click.
      const input = lastInput()
      return (event as MouseEvent).detail === 0 && input instanceof KeyboardEvent && input.key.startsWith("Arrow")
        ? { reason: "list-navigation", event: input }
        : { reason: "item-press", event }
    },
  })
}
