import type { ElementProps, RemixNode } from "remix/component"
import { jsx } from "remix/component/jsx-runtime"
import type { PrimitiveHandle } from "../primitive.tsx"

type Render = ((props: ElementProps, state: any) => RemixNode) | undefined

/**
 * A part's `render` that renders the element, by the author's `render` or
 * as `tag`, and `after` beside it, like the hidden native input a form
 * control submits with. React's `controlRender`, with the field's part in
 * `mix` instead of in the props.
 */
export function renderWith(tag: string, render: Render, after: RemixNode): (props: ElementProps, state: any) => RemixNode {
  return (props, state) => {
    const { key, ...rest } = props as ElementProps & { key?: unknown }
    return (
      <>
        {render ? render(props, state) : jsx(tag, rest, key)}
        {after}
      </>
    )
  }
}

/** Children, or a function of state that returns them, followed by `after`. */
export function withAfter(children: unknown, after: RemixNode): (state: any) => RemixNode {
  return (state) => (
    <>
      {typeof children === "function" ? children(state) : (children as RemixNode)}
      {after}
    </>
  )
}

/**
 * A getter of a group's api, the same function for as long as the group is,
 * so a member's `group` option doesn't change on every render.
 */
export function groupReader(): (group: PrimitiveHandle<any> | undefined | null) => (() => unknown) | undefined {
  const readers = new WeakMap<PrimitiveHandle<any>, () => unknown>()
  return (group) => {
    if (!group) {
      return undefined
    }
    let read = readers.get(group)
    if (!read) {
      readers.set(group, (read = () => group.api))
    }
    return read
  }
}
