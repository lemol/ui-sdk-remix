import type { StateOf } from "@ui-sdk/core"
import { passwordInput as passwordInputPrimitive } from "@ui-sdk/core/password-input"
import type { Handle } from "remix/component"
import { fieldControlIdOf, useFieldControl, withMix, type FieldJoin } from "./internal/field-context.ts"
import { createContext, createMixins, createParts, usePart, type PartProps } from "./primitive.tsx"

/**
 * The password input, the Remix way: `passwordInput.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const passwordInput = createMixins(passwordInputPrimitive)

const parts = createParts(passwordInput, { root: "div", toggle: "button" })

type Control = { field: FieldJoin | null; value: string | undefined; defaultValue: string | undefined }

const ControlContext = createContext<Control>("UiSdkPasswordInputControl")

type PasswordInputProps = Parameters<typeof parts.Root>[0]["props"]

/**
 * A password input with a button that shows and hides what's typed. The
 * root holds a `PasswordInputControl` and a `PasswordInputToggle`. Inside a
 * Field, the control takes the field's id, label, name and disabled state.
 * @stable
 */
export function PasswordInput(handle: Handle<PasswordInputProps>) {
  return () => {
    const field = useFieldControl(handle)
    const { value, defaultValue, name, disabled, ...props } = handle.props as PasswordInputProps
    return (
      <ControlContext.Provider value={{ field, value, defaultValue }}>
        <parts.Root
          {...(props as PasswordInputProps)}
          value={value}
          defaultValue={defaultValue}
          name={name ?? field?.name}
          disabled={disabled || field?.disabled}
          controlId={fieldControlIdOf(handle)}
        />
      </ControlContext.Provider>
    )
  }
}

/** The password's `input`. @stable */
export function PasswordInputControl(handle: Handle<PartProps<"input", StateOf<typeof passwordInputPrimitive, "control">>>) {
  const control = usePart(handle, passwordInputPrimitive, "control", "input")
  return () => {
    const { field, value, defaultValue } = ControlContext.get(handle) ?? { field: null }
    const { id, mix, ...props } = handle.props
    return control.render(
      { id: id as string | undefined },
      { ...props, id, value, defaultValue, mix: withMix(mix, field?.mix(handle.props)) } as never,
    )
  }
}

/** The button that shows and hides the password. @stable */
export const PasswordInputToggle = parts.Toggle

export { createPasswordInputController } from "@ui-sdk/core/password-input"
export type * from "@ui-sdk/core/password-input"
