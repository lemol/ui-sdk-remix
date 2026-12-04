import type { StateOf } from "@ui-sdk/core"
import { numberInput as numberInputPrimitive, type NumberInputOptions } from "@ui-sdk/core/number-input"
import type { Handle, RemixNode } from "remix/component"
import { FieldContext, fieldControlIdOf, joinField, type FieldJoin } from "./internal/field-context.ts"
import { useEditableInput } from "./internal/form-controls-input.tsx"
import { withAfter } from "./internal/form-controls-shared.tsx"
import {
  controllerTarget,
  createContext,
  createMixins, createParts,
  PartView,
  provideController,
  renderElement,
  usePart,
  usePrimitive,
  type PartProps,
  type PrimitiveHandle,
  Portal,
} from "./primitive.tsx"

/**
 * The number input, the Remix way: `numberInput.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const numberInput = createMixins(numberInputPrimitive)

const parts = createParts(numberInput, { group: "div", increment: "button", decrement: "button" })

type Context = { owner: PrimitiveHandle<typeof numberInputPrimitive>; field: FieldJoin | null }

const NumberInputContext = createContext<Context | null>("UiSdkNumberInput")

function useNumberInput(handle: Handle<any, any>, part: string): Context {
  const context = NumberInputContext.get(handle)
  if (!context) {
    throw new Error(`${part} must be used inside <NumberInput>.`)
  }
  return context
}

export type NumberInputProps = NumberInputOptions & PartProps<"div", StateOf<typeof numberInputPrimitive, "root">>

function HiddenInput(handle: Handle) {
  const input = usePart(handle, numberInputPrimitive, "hidden-input", "input")
  return () => input.render({})
}

/**
 * A number field that formats for the page's locale, steps with the arrow
 * keys, wheel, buttons and a scrub area, and submits its value through a
 * hidden input. Inside a Field, its control takes the field's id, label,
 * name and disabled state.
 * @stable
 */
export function NumberInput(handle: Handle<NumberInputProps>) {
  const owner = usePrimitive(handle, numberInputPrimitive, () => {
    const field = FieldContext.get(handle) ?? null
    const p = handle.props
    return {
      value: p.value,
      defaultValue: p.defaultValue,
      onValueChange: p.onValueChange,
      onValueCommit: p.onValueCommit,
      min: p.min,
      max: p.max,
      step: p.step,
      largeStep: p.largeStep,
      smallStep: p.smallStep,
      format: p.format,
      locale: p.locale,
      wheel: p.wheel,
      disabled: p.disabled || field?.disabled,
      readOnly: p.readOnly,
      required: p.required,
      name: p.name ?? field?.name,
      form: p.form,
      controller: p.controller,
      debug: p.debug,
      controlId: fieldControlIdOf(handle),
    }
  })
  const root = usePart(handle, owner, "root", "div")
  return () => {
    const field = joinField(FieldContext.get(handle) ?? null)
    provideController(handle, handle.props.controller as object | undefined, owner)
    const {
      value: _value,
      defaultValue: _defaultValue,
      onValueChange: _onValueChange,
      onValueCommit: _onValueCommit,
      min: _min,
      max: _max,
      step: _step,
      largeStep: _largeStep,
      smallStep: _smallStep,
      format: _format,
      locale: _locale,
      wheel: _wheel,
      disabled: _disabled,
      readOnly: _readOnly,
      required: _required,
      name: _name,
      form: _form,
      controller: _controller,
      debug: _debug,
      children,
      ...props
    } = handle.props
    return (
      <NumberInputContext.Provider value={{ owner, field }}>
        {root.render({}, { ...props, children: withAfter(children, <HiddenInput />) } as never)}
      </NumberInputContext.Provider>
    )
  }
}

/** Lays out the control and its buttons. @stable */
export const NumberInputGroup = parts.Group

/** The text `input` the number is typed in. @stable */
export function NumberInputControl(handle: Handle<PartProps<"input", StateOf<typeof numberInputPrimitive, "control">>>) {
  const control = useEditableInput(handle, numberInputPrimitive, "control", "NumberInputControl")
  return () => {
    const { owner, field } = useNumberInput(handle, "NumberInputControl")
    return control.render({}, handle.props, [field?.mix(handle.props)], owner)
  }
}

/** A button that steps the value up. @stable */
export const NumberInputIncrement = parts.Increment
/** A button that steps the value down. @stable */
export const NumberInputDecrement = parts.Decrement

const unconnected = { value: null, disabled: false, readOnly: false, required: false, scrubbing: false }

type ScrubAreaProps = {
  orientation?: "horizontal" | "vertical"
  pixelsPerStep?: number
  controller?: object
} & PartProps<"span", StateOf<typeof numberInputPrimitive, "scrub-area">>

/**
 * An area, like the field's label, that changes the value as the pointer
 * drags across it. Given the root's `controller`, it works outside the root.
 * @stable
 */
export function NumberInputScrubArea(handle: Handle<ScrubAreaProps>) {
  const area = new PartView(handle, "scrub-area")
  return () => {
    const { orientation, pixelsPerStep, controller, ...props } = handle.props
    const context = NumberInputContext.get(handle)
    const target = controller ? controllerTarget(handle, controller) : context?.owner
    if (!target) {
      return renderElement("span", props, props.render as never, unconnected)
    }
    const element = area.render(target, { orientation, pixelsPerStep }, props, "span")
    return context?.owner === target ? (
      element
    ) : (
      <NumberInputContext.Provider value={{ owner: target as Context["owner"], field: null }}>
        {element}
      </NumberInputContext.Provider>
    )
  }
}

/**
 * A cursor shown while scrubbing, in place of the pointer, which the browser
 * hides. It renders where it's written, with fixed positioning, since Remix
 * has no portals.
 * @stable
 */
export function NumberInputScrubAreaCursor(handle: Handle<PartProps<"span", StateOf<typeof numberInputPrimitive, "scrub-area-cursor">>>) {
  const cursor = new PartView(handle, "scrub-area-cursor")
  return (): RemixNode => {
    const context = NumberInputContext.get(handle)
    if (!context) {
      return null
    }
    // Shown while scrubbing, at the pointer, over everything: on `document.body`, as in React.
    const body = typeof document === "undefined" ? undefined : document.body
    return <Portal container={body}>{cursor.render(context.owner, {}, handle.props, "span")}</Portal>
  }
}

export { createNumberInputController } from "@ui-sdk/core/number-input"
export type * from "@ui-sdk/core/number-input"
