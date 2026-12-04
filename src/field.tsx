import { field as fieldPrimitive, fieldGroup as fieldGroupPrimitive, fieldSet as fieldSetPrimitive, type FieldErrorState } from "@ui-sdk/core/field"
import { checkFieldOutside, fieldOutsideAttrs, fieldOutsideErrorShown, fieldOutsideState } from "@ui-sdk/core/renderer"
import type { FieldOutsideSlot } from "@ui-sdk/core/renderer"
import type { ValidityKey } from "@ui-sdk/core/field"
import { ref, type Handle, type RemixNode } from "remix/component"
import { FieldContext, withMix } from "./internal/field-context.ts"
import { createMixins,
  createContext,
  PartView,
  renderElement,
  usePart,
  usePrimitive,
  type PartProps,
  type PrimitiveHandle,
} from "./primitive.tsx"

/**
 * The field, the Remix way: `field.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below render the same behavior. @stable
 */
export const field = createMixins(fieldPrimitive)

/**
 * The field group, the Remix way: `fieldGroup.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below render the same behavior. @stable
 */
export const fieldGroup = createMixins(fieldGroupPrimitive)

/**
 * The field set, the Remix way: `fieldSet.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below render the same behavior. @stable
 */
export const fieldSet = createMixins(fieldSetPrimitive)

const Described = createContext<PrimitiveHandle<typeof fieldPrimitive> | PrimitiveHandle<typeof fieldSetPrimitive> | null>(
  "UiSdkFieldDescribed",
)

const fixes: Partial<Record<FieldOutsideSlot, string>> = {
  label: "Put the control inside it, or point its `for` at the control.",
}

/** A field part rendered outside a Field: plain, with a warning in development where it can't work. */
function outside(slot: FieldOutsideSlot, tag: string, props: Record<string, any>): RemixNode {
  const { render, ...rest } = props
  const check =
    slot === "label" || slot === "control"
      ? ref((el: Element) => checkFieldOutside(el, slot, fixes[slot]))
      : undefined
  return renderElement(
    tag,
    { ...fieldOutsideAttrs(slot), ...rest, mix: withMix(rest.mix, check) },
    render,
    fieldOutsideState,
  )
}

type FieldOptions = { name?: string; disabled?: boolean; invalid?: boolean; debug?: boolean }

/**
 * Groups a label, a control, a description and errors, links them, and
 * tracks the control's validity. Controls inside it take its name and
 * disabled state.
 * @stable
 */
export function Field(handle: Handle<FieldOptions & PartProps<"div">>) {
  const field = usePrimitive(handle, fieldPrimitive, () => {
    const { name, disabled, invalid, debug } = handle.props
    return { name, disabled, invalid, debug }
  })
  const root = usePart(handle, field, "root", "div")
  return () => {
    const { name, disabled, invalid: _invalid, debug: _debug, ...props } = handle.props
    return (
      <FieldContext.Provider value={{ handle: field, name, disabled }}>
        <Described.Provider value={field}>{root.render({}, props)}</Described.Provider>
      </FieldContext.Provider>
    )
  }
}

/** The field's label, pointing at its control. @stable */
export function FieldLabel(handle: Handle<PartProps<"label">>) {
  const view = new PartView(handle, "label")
  return () => {
    const field = FieldContext.get(handle)
    if (!field) {
      return outside("label", "label", handle.props)
    }
    return view.render(field.handle, { id: handle.props.id }, handle.props, "label")
  }
}

/** Text that describes the field's control, or a fieldset's. @stable */
export function FieldDescription(handle: Handle<PartProps<"p">>) {
  const view = new PartView(handle, "description")
  const made = `ui-sdk-${handle.id}`
  return () => {
    const described = Described.get(handle)
    if (!described) {
      return outside("description", "p", handle.props)
    }
    return view.render(described as PrimitiveHandle<any>, { id: handle.props.id, value: made }, handle.props, "p")
  }
}

const message = (state: FieldErrorState) => state.message

/**
 * An error message, shown while the control is invalid, or only for the
 * problem `match` names. Its children default to the browser's message.
 * @stable
 */
export function FieldError(handle: Handle<PartProps<"div", FieldErrorState> & { match?: boolean | ValidityKey }>) {
  const view = new PartView(handle, "error")
  const made = `ui-sdk-${handle.id}`
  return () => {
    const { match, children = message, ...props } = handle.props
    const field = FieldContext.get(handle)
    if (!field) {
      return fieldOutsideErrorShown({ match }) ? outside("error", "div", { ...props, children }) : null
    }
    return view.render(field.handle, { id: props.id, value: made, match }, { ...props, children }, "div")
  }
}

/**
 * The field's control, an `input` unless `render` gives another element.
 * Components like Input and Checkbox join a field on their own.
 * @stable
 */
export function FieldControl(handle: Handle<PartProps<"input">>) {
  const view = new PartView(handle, "control")
  return () => {
    const field = FieldContext.get(handle)
    const { name, ...props } = handle.props as Record<string, any>
    if (!field) {
      return outside("control", "input", handle.props)
    }
    return view.render(
      field.handle,
      { id: props.id, describedBy: props["aria-describedby"] },
      { ...props, name: name ?? field.name },
      "input",
    )
  }
}

/**
 * A `fieldset` for related fields, like a group of radios. Its legend names
 * it, its descriptions describe it, and `disabled` disables every field in it.
 * @stable
 */
export function FieldSet(handle: Handle<{ disabled?: boolean; debug?: boolean } & PartProps<"fieldset">>) {
  const set = usePrimitive(handle, fieldSetPrimitive, () => ({ disabled: handle.props.disabled, debug: handle.props.debug }))
  const root = usePart(handle, set, "set", "fieldset")
  return () => {
    const { disabled: _disabled, debug: _debug, ...props } = handle.props
    return <Described.Provider value={set}>{root.render({}, props)}</Described.Provider>
  }
}

/** The fieldset's caption. @stable */
export function FieldLegend(handle: Handle<PartProps<"legend">>) {
  const legend = usePart(handle, fieldSetPrimitive, "legend", "legend")
  return () => legend.render({ id: handle.props.id }, handle.props)
}

/** Lays out fields that belong together, like a row of name fields. @stable */
export function FieldGroup(handle: Handle<{ debug?: boolean } & PartProps<"div">>) {
  const group = usePrimitive(handle, fieldGroupPrimitive, () => ({ debug: handle.props.debug }))
  const root = usePart(handle, group, "group", "div")
  return () => {
    const { debug: _debug, ...props } = handle.props
    return root.render({}, props)
  }
}

export { useFieldControl } from "./internal/field-context.ts"
export type * from "@ui-sdk/core/field"
