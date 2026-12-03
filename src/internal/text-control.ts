import type { FieldJoin } from "./field-context.ts"
import { withMix } from "./field-context.ts"

/** The slot props of a text control's root: its disabled, read-only and required states, with its field's. */
export function controlProps(props: Record<string, any>, field: FieldJoin | null) {
  return {
    disabled: props.disabled || field?.disabled,
    readOnly: props.readOnly ?? props.readonly,
    required: props.required,
  }
}

/**
 * The element props of a text control: the field's name unless given, the
 * value or default value, and the field's control mixin ahead of the part's.
 */
export function elementProps(
  props: Record<string, any>,
  field: FieldJoin | null,
  value: string | undefined,
  defaultValue: string | undefined,
) {
  // `renderElement` leaves out undefined props, so an uncontrolled value stays uncontrolled.
  return { name: field?.name, ...props, value, defaultValue, mix: withMix(props.mix, field?.mix(props)) }
}
