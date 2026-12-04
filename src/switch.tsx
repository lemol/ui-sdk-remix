import { switchPrimitive } from "@ui-sdk/core/switch"
import type { Handle } from "remix/component"
import { useFieldControl, withMix } from "./internal/field-context.ts"
import { renderWith } from "./internal/form-controls-shared.tsx"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The switch, the Remix way: `switchControl.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const switchControl = createMixins(switchPrimitive)

const parts = createParts(switchControl, { root: "button", thumb: "span", input: "input" })

type SwitchProps = Parameters<typeof parts.Root>[0]["props"]

/**
 * A switch: a button that turns something on or off, with a visually hidden
 * native checkbox after it, in the server HTML too, so a form submits it
 * before the page hydrates and resets it with the form. Inside a Field, it
 * takes the field's label, name and disabled state.
 * @stable
 */
export function Switch(handle: Handle<SwitchProps>) {
  return () => {
    const field = useFieldControl(handle)
    const { disabled, name, render, mix, ...props } = handle.props as SwitchProps
    return (
      <parts.Root
        {...(props as SwitchProps)}
        disabled={disabled || field?.disabled}
        name={name ?? field?.name}
        mix={withMix(mix, field?.mix(props))}
        render={renderWith("button", render, <parts.Input />)}
      />
    )
  }
}

/** The switch's thumb, which shows its state. @stable */
export const SwitchThumb = parts.Thumb

export { createSwitchController } from "@ui-sdk/core/switch"
export type * from "@ui-sdk/core/switch"
