import { textarea as textareaPrimitive, type TextareaOptions } from "@ui-sdk/core/input"
import type { Handle } from "remix/component"
import { useFieldControl } from "./internal/field-context.ts"
import { controlProps, elementProps } from "./internal/text-control.ts"
import { createMixins, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

/**
 * The textarea, the Remix way: `textarea.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below render the same behavior. @stable
 */
export const textarea = createMixins(textareaPrimitive)

export type TextareaProps = TextareaOptions & PartProps<"textarea">

/**
 * A multi-line text input that can grow with its content (`autoResize`) and
 * submit on a shortcut (`onSubmit`, `submitShortcut`). Joins a Field like Input.
 * @stable
 */
export function Textarea(handle: Handle<TextareaProps>) {
  const textarea = usePrimitive(handle, textareaPrimitive, () => {
    const { value, defaultValue, onValueChange, controller, debug, autoResize, onSubmit, submitShortcut } = handle.props
    return { value, defaultValue, onValueChange, controller, debug, autoResize, onSubmit, submitShortcut }
  })
  const root = usePart(handle, textarea, "root", "textarea")
  return () => {
    const field = useFieldControl(handle)
    const {
      value,
      defaultValue,
      onValueChange: _change,
      controller: _controller,
      debug: _debug,
      autoResize: _autoResize,
      onSubmit: _submit,
      submitShortcut: _shortcut,
      ...props
    } = handle.props
    return root.render(controlProps(props, field), elementProps(props, field, value, defaultValue) as never)
  }
}

export { createInputController } from "@ui-sdk/core/input"
export type * from "@ui-sdk/core/input"
