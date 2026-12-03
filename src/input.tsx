import { input as inputPrimitive, inputGroup, type InputOptions } from "@ui-sdk/core/input"
import type { Handle } from "remix/component"
import { useFieldControl } from "./internal/field-context.ts"
import { controlProps, elementProps } from "./internal/text-control.ts"
import { createParts, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

export type InputProps = InputOptions & PartProps<"input">

/**
 * A text input, uncontrolled with `defaultValue` or controlled with `value`
 * and `onValueChange`. Inside a Field it takes the field's id, name and
 * disabled state, and its label and descriptions.
 * @stable
 */
export function Input(handle: Handle<InputProps>) {
  const input = usePrimitive(handle, inputPrimitive, () => {
    const { value, defaultValue, onValueChange, controller, debug } = handle.props
    return { value, defaultValue, onValueChange, controller, debug }
  })
  const root = usePart(handle, input, "root", "input")
  return () => {
    const field = useFieldControl(handle)
    const { value, defaultValue, onValueChange: _change, controller: _controller, debug: _debug, ...props } =
      handle.props
    return root.render(controlProps(props, field), elementProps(props, field, value, defaultValue) as never)
  }
}

const parts = createParts(inputGroup, { clear: "button" })

/** An input with addons, like an icon or a clear button. @stable */
export function InputGroup(handle: Handle<{ debug?: boolean } & PartProps<"div">>) {
  const group = usePrimitive(handle, inputGroup, () => ({ debug: handle.props.debug }))
  const root = usePart(handle, group, "group", "div")
  return () => {
    const { debug: _debug, ...props } = handle.props
    return root.render({}, props)
  }
}

/** Clears the group's input, shown while it has a value. @stable */
export const InputClear = parts.Clear

export { createInputController } from "@ui-sdk/core/input"
export type * from "@ui-sdk/core/input"
