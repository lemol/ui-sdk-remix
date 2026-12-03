import type { StateOf } from "@ui-sdk/core"
import { radioGroup, type RadioGroupOptions } from "@ui-sdk/core/radio"
import type { ElementProps, Handle, RemixNode } from "remix/component"
import { FieldContext, joinField, withMix, type FieldScope } from "./internal/field-context.ts"
import { renderWith } from "./internal/form-controls-shared.tsx"
import { createContext, createParts, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

const parts = createParts(radioGroup, { indicator: "span" })

/** The field around a radio group, which its radios don't join themselves. */
const GroupFieldContext = createContext<FieldScope | null>("UiSdkRadioGroupField")

export type RadioGroupProps = RadioGroupOptions & PartProps<"div", StateOf<typeof radioGroup, "group">>

/**
 * Radios that share one value, moved between with the arrow keys. Inside a
 * Field, the group takes the field's label, name and disabled state.
 * @stable
 */
export function RadioGroup(handle: Handle<RadioGroupProps>) {
  const group = usePrimitive(handle, radioGroup, () => {
    const field = FieldContext.get(handle) ?? null
    const p = handle.props
    return {
      value: p.value,
      defaultValue: p.defaultValue,
      onValueChange: p.onValueChange,
      disabled: p.disabled || field?.disabled,
      readOnly: p.readOnly,
      required: p.required,
      name: p.name ?? field?.name,
      form: p.form,
      loop: p.loop,
      controller: p.controller,
      debug: p.debug,
    }
  })
  const root = usePart(handle, group, "group", "div")
  return () => {
    const groupField = FieldContext.get(handle) ?? null
    const field = joinField(groupField)
    const {
      value: _value,
      defaultValue: _defaultValue,
      onValueChange: _onValueChange,
      disabled: _disabled,
      readOnly: _readOnly,
      required: _required,
      name: _name,
      form: _form,
      loop: _loop,
      controller: _controller,
      debug: _debug,
      mix,
      ...props
    } = handle.props
    return (
      <GroupFieldContext.Provider value={groupField}>
        {root.render({}, { ...props, mix: withMix(mix, field?.mix(props)) } as never)}
      </GroupFieldContext.Provider>
    )
  }
}

function RadioInput(handle: Handle<{ value: string; disabled?: boolean }>) {
  const input = usePart(handle, radioGroup, "input", "input")
  return () => input.render({ value: handle.props.value, disabled: handle.props.disabled })
}

export type RadioProps = { value: string; disabled?: boolean } & Omit<
  PartProps<"button", StateOf<typeof radioGroup, "root">>,
  "value" | "disabled"
>

/**
 * One radio of a `RadioGroup`: a button with `role="radio"`, with a
 * visually hidden native radio after it so a form submits the group's value.
 * @stable
 */
export function Radio(handle: Handle<RadioProps>) {
  const radio = usePart(handle, radioGroup, "root", "button")
  return () => {
    const nearest = FieldContext.get(handle) ?? null
    const groupField = GroupFieldContext.get(handle) ?? null
    const field = joinField(nearest === groupField ? null : nearest)
    const { value, disabled, render, mix, ...props } = handle.props
    const isDisabled = disabled || field?.disabled
    return radio.render(
      { value, disabled: isDisabled },
      {
        ...props,
        mix: withMix(mix, field?.mix(props)),
        render: renderWith(
          "button",
          render as ((props: ElementProps, state: unknown) => RemixNode) | undefined,
          <RadioInput value={value} disabled={isDisabled} />,
        ),
      } as never,
    )
  }
}

/** Shows whether its radio is checked. @stable */
export const RadioIndicator = parts.Indicator

export { createRadioGroupController } from "@ui-sdk/core/radio"
export type * from "@ui-sdk/core/radio"
