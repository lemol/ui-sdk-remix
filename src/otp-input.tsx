import type { StateOf } from "@ui-sdk/core"
import { otpInput } from "@ui-sdk/core/otp-input"
import type { Handle } from "remix/component"
import { useFieldControl } from "./internal/field-context.ts"
import { useEditableInput } from "./internal/form-controls-input.tsx"
import { withAfter } from "./internal/form-controls-shared.tsx"
import { createParts, usePart, type PartProps } from "./primitive.tsx"

const parts = createParts(otpInput, { root: "div", group: "div", separator: "div" })

type ControlProps = {
  id?: string
  autofocus?: boolean
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: unknown
}

/** The one native input that holds the code, laid over the slots. */
function OTPInputControl(handle: Handle<ControlProps>) {
  const control = useEditableInput(handle, otpInput, "control", "OTPInputControl")
  return () => {
    const field = useFieldControl(handle)
    return control.render({}, handle.props, [field?.mix(handle.props)])
  }
}

type OTPInputProps = Parameters<typeof parts.Root>[0]["props"] & { autofocus?: boolean }

/**
 * A one-time code input: slots that show each character, over one native
 * input that takes typing, pasting and autofill. Inside a Field, the input
 * takes the field's id, label, name and disabled state.
 * @stable
 */
export function OTPInput(handle: Handle<OTPInputProps>) {
  return () => {
    const field = useFieldControl(handle)
    const {
      id,
      autofocus,
      "aria-label": label,
      "aria-labelledby": labelledBy,
      "aria-describedby": describedBy,
      "aria-invalid": invalid,
      disabled,
      name,
      children,
      ...props
    } = handle.props as OTPInputProps & Record<string, any>
    const input = (
      <OTPInputControl
        id={id}
        autofocus={autofocus}
        aria-label={label}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid}
      />
    )
    return (
      <parts.Root
        {...(props as OTPInputProps)}
        disabled={disabled || field?.disabled}
        name={name ?? field?.name}
        children={withAfter(children, input) as never}
      />
    )
  }
}

/** Groups slots, like the two halves of a code. @stable */
export const OTPInputGroup = parts.Group

const char = (state: StateOf<typeof otpInput, "slot">) => state.char

/** One character's slot, at `index`. Its children default to the character. @stable */
export function OTPInputSlot(
  handle: Handle<{ index: number } & PartProps<"div", StateOf<typeof otpInput, "slot">>>,
) {
  const slot = usePart(handle, otpInput, "slot", "div")
  return () => {
    const { index, children = char, ...props } = handle.props
    return slot.render({ index, id: String(index) } as never, { ...props, children } as never)
  }
}

/** A separator between groups of slots. @stable */
export const OTPInputSeparator = parts.Separator

export { createOTPInputController } from "@ui-sdk/core/otp-input"
export type * from "@ui-sdk/core/otp-input"
