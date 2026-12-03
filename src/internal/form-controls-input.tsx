import type { Primitive } from "@ui-sdk/core"
import type { Handle, MixinDescriptor, RemixNode } from "remix/component"
import { createPartMixin, hostPatch, nearest, PartView, type PrimitiveHandle } from "../primitive.tsx"

/**
 * A part mixin for an `input` whose value the user edits and core writes
 * itself, like a slider thumb's range input or an OTP's text input. Core's
 * `value` attribute becomes the default value, as in React: Remix would read
 * a `value` as a controlled one and put it back after each keystroke.
 */
const editable = createPartMixin((props, own) => {
  const { value, ...rest } = own
  const patch = hostPatch(props, rest)
  if (value !== undefined && props.value == null && props.defaultValue == null) {
    patch.defaultValue = value
  }
  return patch
})

/**
 * An editable `input` part of the nearest instance of `primitive`, or of
 * `owner`, rendered like any part: its props take `render`, and a class,
 * style and children that are functions of its state. `extra` mixins, like
 * a field's, go before the part's own.
 */
export function useEditableInput(handle: Handle<any, any>, primitive: Primitive, slot: string, name: string) {
  const view = new PartView(handle, slot, editable)
  return {
    render(
      slotProps: object,
      props: Record<string, any>,
      extra: (MixinDescriptor<any, any, any> | null | undefined)[] = [],
      owner?: PrimitiveHandle<any> | null,
    ): RemixNode {
      const found = owner ?? nearest(handle, primitive)
      if (!found) {
        throw new Error(`${name} must be used inside its root.`)
      }
      const { mix, ...rest } = props
      const user = Array.isArray(mix) ? mix : mix ? [mix] : []
      return view.render(found, slotProps, { ...rest, mix: [...user, ...extra.filter(Boolean)] }, "input")
    },
  }
}
