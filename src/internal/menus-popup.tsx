import type { Primitive } from "@ui-sdk/core"
import type { ElementProps, Handle, RemixNode } from "remix/component"
import { createContext, nearest, PartView, renderElement, samePart, type PrimitiveHandle } from "../primitive.tsx"

type Render = ((props: ElementProps, state: any) => RemixNode) | undefined

/**
 * Wraps a popup's content in its `viewport` part while the primitive has one,
 * like a dialog or popover shown as a sheet, which scrolls in the viewport.
 */
export function sheetViewport(owner: PrimitiveHandle<any> | undefined, render: Render): Render {
  return (props, state) => {
    const element = renderElement("div", props, render, state)
    return owner && owner.present("viewport" as never) ? (
      <div mix={owner.part("viewport" as never)}>{element}</div>
    ) : (
      element
    )
  }
}

const text = (state: { text: string }) => state.text

/**
 * A trigger that shares its `shortcut` with the shortcut part inside it, and
 * that shortcut part: it shows the trigger's keys unless given its own, and
 * renders nothing inside a trigger that isn't connected to its root yet.
 */
export function shortcutParts<P extends Primitive>(
  primitive: P,
  name: string,
  Trigger: (handle: Handle<any>) => () => RemixNode,
  options: { inherits?: boolean } = {},
) {
  const TriggerContext = createContext<{ shortcut: string | undefined }>(`${name}Trigger`)

  function ShortcutTrigger(handle: Handle<Record<string, any>>) {
    return () => (
      <TriggerContext.Provider value={{ shortcut: handle.props.shortcut }}>
        <Trigger {...handle.props} />
      </TriggerContext.Provider>
    )
  }

  function Shortcut(handle: Handle<Record<string, any>>) {
    const view = new PartView(handle, "shortcut")
    return () => {
      const owner = nearest(handle, primitive)
      const trigger = TriggerContext.get(handle)
      if (!owner) {
        if (trigger) {
          return null
        }
        throw new Error(`${name} parts must be used inside <${name}>.`)
      }
      const { shortcut, children = text, ...props } = handle.props
      const own = options.inherits === false ? shortcut : (shortcut ?? trigger?.shortcut)
      return view.render(owner as PrimitiveHandle<any>, { shortcut: own }, { ...props, children }, "span")
    }
  }

  return { Trigger: samePart(ShortcutTrigger, Trigger), Shortcut }
}

/** A popup's content part, wrapped in its viewport while it has one. */
export function sheetContent<P extends Primitive>(
  primitive: P,
  Content: (handle: Handle<any>) => () => RemixNode,
) {
  function SheetContent(handle: Handle<Record<string, any>>) {
    return () => {
      const owner = nearest(handle, primitive) as PrimitiveHandle<any> | undefined
      return <Content {...handle.props} render={sheetViewport(owner, handle.props.render)} />
    }
  }
  return samePart(SheetContent, Content)
}
