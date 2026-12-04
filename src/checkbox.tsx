import type { StateOf } from "@ui-sdk/core"
import { checkbox as checkboxPrimitive, checkboxGroup as checkboxGroupPrimitive, type CheckboxGroupOptions } from "@ui-sdk/core/checkbox"
import type { Handle } from "remix/component"
import { FieldContext, joinField, withMix, type FieldScope } from "./internal/field-context.ts"
import { groupReader, renderWith } from "./internal/form-controls-shared.tsx"
import { createContext, createMixins, createParts, usePart, usePrimitive, type PartProps, type PrimitiveHandle } from "./primitive.tsx"

/**
 * The checkbox, the Remix way: `checkbox.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const checkbox = createMixins(checkboxPrimitive)

/**
 * The checkbox group, the Remix way: `checkboxGroup.Context` owns the
 * selected values, and each checkbox joins it through its Context's `group`:
 * `<checkbox.Context value="a" group={() => checkboxGroup.read(handle).api}>`,
 * as the `Checkbox` component does inside a `CheckboxGroup`. @stable
 */
export const checkboxGroup = createMixins(checkboxGroupPrimitive)

const parts = createParts(checkbox, { root: "button", indicator: "span" })

const GroupContext = createContext<PrimitiveHandle<typeof checkboxGroupPrimitive> | null>("UiSdkCheckboxGroup")
/** The field around a checkbox group, which its checkboxes don't join themselves. */
const GroupFieldContext = createContext<FieldScope | null>("UiSdkCheckboxGroupField")

function CheckboxInput(handle: Handle) {
  const input = usePart(handle, checkboxPrimitive, "input", "input")
  return () => input.render({})
}

function GroupInput(handle: Handle) {
  const input = usePart(handle, checkboxGroupPrimitive, "group-input", "input")
  return () => input.render({})
}

type CheckboxProps = Parameters<typeof parts.Root>[0]["props"]

/**
 * A checkbox: a button with `role="checkbox"`, checked, unchecked or
 * indeterminate, with a visually hidden native checkbox after it so a form
 * submits it, before the page hydrates too. Inside a `CheckboxGroup`, its
 * `value` joins the group's. Inside a Field, it takes the field's label,
 * name and disabled state.
 * @stable
 */
export function Checkbox(handle: Handle<Omit<CheckboxProps, "group">>) {
  const readGroup = groupReader()
  return () => {
    const group = GroupContext.get(handle) ?? null
    const nearest = FieldContext.get(handle) ?? null
    const groupField = GroupFieldContext.get(handle) ?? null
    const field = joinField(group && nearest === groupField ? null : nearest)
    const { disabled, name, render, mix, ...props } = handle.props as CheckboxProps
    return (
      <parts.Root
        {...(props as CheckboxProps)}
        disabled={disabled || field?.disabled}
        name={name ?? (group ? undefined : field?.name)}
        group={readGroup(group) as never}
        mix={withMix(mix, field?.mix(props))}
        render={renderWith("button", render, <CheckboxInput />)}
      />
    )
  }
}

/** Shows the checkbox's state, like a check mark. @stable */
export const CheckboxIndicator = parts.Indicator

export type CheckboxGroupProps = CheckboxGroupOptions & PartProps<"div", StateOf<typeof checkboxGroupPrimitive, "group">>

/**
 * Checkboxes that share one list of values. A checkbox with `parent`
 * checks or unchecks every value in `allValues`. Inside a Field, the group
 * takes the field's label, name and disabled state.
 * @stable
 */
export function CheckboxGroup(handle: Handle<CheckboxGroupProps>) {
  const group = usePrimitive(handle, checkboxGroupPrimitive, () => {
    const field = FieldContext.get(handle) ?? null
    const p = handle.props
    return {
      value: p.value,
      defaultValue: p.defaultValue,
      onValueChange: p.onValueChange,
      allValues: p.allValues,
      disabled: p.disabled || field?.disabled,
      readOnly: p.readOnly,
      required: p.required,
      name: p.name ?? field?.name,
      form: p.form,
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
      allValues: _allValues,
      disabled: _disabled,
      readOnly: _readOnly,
      required: _required,
      name: _name,
      form: _form,
      controller: _controller,
      debug: _debug,
      render,
      mix,
      ...props
    } = handle.props
    return (
      <GroupContext.Provider value={group}>
        <GroupFieldContext.Provider value={groupField}>
          {root.render({}, {
            ...props,
            mix: withMix(mix, field?.mix(props)),
            render: renderWith("div", render, <GroupInput />),
          } as never)}
        </GroupFieldContext.Provider>
      </GroupContext.Provider>
    )
  }
}

export { createCheckboxController, createCheckboxGroupController } from "@ui-sdk/core/checkbox"
export type * from "@ui-sdk/core/checkbox"
