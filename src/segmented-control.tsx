import type { StateOf } from "@ui-sdk/core"
import { segmentedControl as segmentedControlPrimitive, type SegmentedControlOptions } from "@ui-sdk/core/segmented-control"
import type { ElementProps, Handle, RemixNode } from "remix/component"
import { FieldContext, joinField, withMix } from "./internal/field-context.ts"
import { renderWith } from "./internal/form-controls-shared.tsx"
import { createMixins, createParts, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

/**
 * The segmented control, the Remix way: `segmentedControl.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const segmentedControl = createMixins(segmentedControlPrimitive)

const parts = createParts(segmentedControl, { indicator: "span" })

export type SegmentedControlProps = SegmentedControlOptions &
  PartProps<"div", StateOf<typeof segmentedControlPrimitive, "root">>

/**
 * A row of buttons where one is selected, like a compact radio group, with
 * an indicator that slides to the selected one. Inside a Field, it takes the
 * field's label, name and disabled state.
 * @stable
 */
export function SegmentedControl(handle: Handle<SegmentedControlProps>) {
  const control = usePrimitive(handle, segmentedControlPrimitive, () => {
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
      orientation: p.orientation,
      controller: p.controller,
      debug: p.debug,
    }
  })
  const root = usePart(handle, control, "root", "div")
  return () => {
    const field = joinField(FieldContext.get(handle) ?? null)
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
      orientation: _orientation,
      controller: _controller,
      debug: _debug,
      mix,
      ...props
    } = handle.props
    return root.render({}, { ...props, mix: withMix(mix, field?.mix(props)) } as never)
  }
}

function SegmentedControlInput(handle: Handle<{ value: string; disabled?: boolean }>) {
  const input = usePart(handle, segmentedControlPrimitive, "input", "input")
  return () => input.render({ value: handle.props.value, disabled: handle.props.disabled })
}

export type SegmentedControlItemProps = { value: string; disabled?: boolean } & Omit<
  PartProps<"button", StateOf<typeof segmentedControlPrimitive, "item">>,
  "value" | "disabled"
>

/** One segment, with a visually hidden native radio after it for forms. @stable */
export function SegmentedControlItem(handle: Handle<SegmentedControlItemProps>) {
  const item = usePart(handle, segmentedControlPrimitive, "item", "button")
  return () => {
    const { value, disabled, render, ...props } = handle.props
    return item.render(
      { value, disabled },
      {
        ...props,
        render: renderWith(
          "button",
          render as ((props: ElementProps, state: unknown) => RemixNode) | undefined,
          <SegmentedControlInput value={value} disabled={disabled} />,
        ),
      } as never,
    )
  }
}

/** Slides to the selected segment. @stable */
export const SegmentedControlIndicator = parts.Indicator

export { createSegmentedControlController } from "@ui-sdk/core/segmented-control"
export type * from "@ui-sdk/core/segmented-control"
