import type { ElementProps, RemixNode } from "remix/component"
import { createPartMixin, hostPatch, type PrimitiveHandle } from "../primitive.tsx"

/**
 * A part mixin that renders the part's `value` as the element's default
 * value. Core writes the current value of these controls itself, like a date
 * segment's text or a calendar's month select, and Remix would control a
 * `value` back to what was rendered on every input. Give it to `PartView`.
 */
export const defaultValueMixin = createPartMixin((props, own) => {
  const patch = hostPatch(props, own)
  if ("value" in patch) {
    const { value, ...rest } = patch
    return { ...rest, defaultValue: value } as ElementProps
  }
  return patch
})

/** Wraps a popup's content in its viewport while the primitive has one, like a sheet. */
export function inViewport(owner: PrimitiveHandle<any>, element: RemixNode): RemixNode {
  return owner.present("viewport") ? <div mix={owner.part("viewport")}>{element}</div> : element
}

/** Picks the keys of a primitive's options out of props, leaving the rest for the element. */
export function splitOptions<T extends Record<string, any>>(
  props: T,
  keys: readonly string[],
): [Record<string, any>, Record<string, any>] {
  const options: Record<string, any> = {}
  const rest: Record<string, any> = {}
  for (const key in props) {
    ;(keys.includes(key) ? options : rest)[key] = props[key]
  }
  return [options, rest]
}
