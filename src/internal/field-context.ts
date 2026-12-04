import type { field as fieldPrimitive } from "@ui-sdk/core/field"
import { fieldControlId } from "@ui-sdk/core/renderer"
import type { Handle, MixinDescriptor } from "remix/component"
import { createContext, createPartMixin, hostPatch, type PrimitiveHandle } from "../primitive.tsx"

/** What a Field shares with the controls inside it. */
export type FieldScope = {
  handle: PrimitiveHandle<typeof fieldPrimitive>
  name: string | undefined
  disabled: boolean | undefined
}

export const FieldContext = createContext<FieldScope | null>("UiSdkField")

/**
 * A field's `control` part joins the element another part renders, like an
 * input's root. It goes before that part's mixin, so the element's own part
 * reads the field's id and label as the author's and yields to them. The
 * field's description list already holds the control's own, so it replaces it.
 */
const controlMixin = createPartMixin((props, own) => {
  const { "aria-describedby": _own, ...rest } = props as Record<string, unknown>
  return hostPatch(own["aria-describedby"] === undefined ? props : rest, own)
})

/** A field a control has joined: its name and disabled state, and the mixin for the control's element. */
export type FieldJoin = {
  name: string | undefined
  disabled: boolean | undefined
  /** The mixin of the field's `control` part, for the element with these author props. */
  mix(props: { id?: unknown; "aria-describedby"?: unknown }): MixinDescriptor<HTMLElement, any, any>
}

/** The field a control is inside, if any. Read it in render. */
export function useFieldControl(handle: Handle<any, any>): FieldJoin | null {
  return joinField(FieldContext.get(handle) ?? null)
}

export function joinField(field: FieldScope | null): FieldJoin | null {
  if (!field) {
    return null
  }
  return {
    name: field.name,
    disabled: field.disabled,
    mix: (props) => {
      field.handle.sync()
      const id = props.id as string | undefined
      const describedBy = props["aria-describedby"] as string | undefined
      const part = field.handle.instance.part("control", {
        ...(id !== undefined && { id }),
        ...(describedBy !== undefined && { describedBy }),
      })
      return controlMixin(part)
    },
  }
}

/** The id a field gives its control, for a control that renders its element elsewhere. */
export function fieldControlIdOf(handle: Handle<any, any>): string | undefined {
  const field = FieldContext.get(handle)
  return field ? fieldControlId(field.handle.api.id) : undefined
}

/** Appends a mixin, or a list of them, before the ones a part adds. */
export function withMix(user: unknown, ...more: (MixinDescriptor<any, any, any> | false | null | undefined)[]) {
  const list = Array.isArray(user) ? user : user ? [user] : []
  return [...list, ...more.filter(Boolean)]
}
