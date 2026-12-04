import type { OptionsOf } from "@ui-sdk/core"
import { toolbar as toolbarPrimitive, type ToolbarGroupState } from "@ui-sdk/core/toolbar"
import type { Handle, RemixNode } from "remix/component"
import { ToolbarContext, ToolbarGroupContext } from "./internal/menus-context.ts"
import { createMixins, createParts, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

/**
 * The toolbar, the Remix way: `toolbar.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const toolbar = createMixins(toolbarPrimitive)

const parts = createParts(toolbar, {
  button: "button",
  link: "a",
  input: "input",
  group: "div",
  separator: "div",
})

export type ToolbarProps = OptionsOf<typeof toolbarPrimitive> & PartProps<"div">

/**
 * A row of controls with one tab stop: arrow keys move focus between its
 * buttons, links, inputs and toggles.
 * @stable
 */
export function Toolbar(handle: Handle<ToolbarProps>) {
  const owner = usePrimitive(handle, toolbarPrimitive, () => {
    const { orientation, loop, disabled, controller, debug } = handle.props
    return { orientation, loop, disabled, controller, debug }
  })
  const root = usePart(handle, owner, "root", "div")
  return () => {
    const { orientation: _o, loop: _l, disabled: _d, controller: _c, debug: _debug, ...props } = handle.props
    return <ToolbarContext.Provider value={owner}>{root.render({}, props)}</ToolbarContext.Provider>
  }
}

/** A button in the toolbar. @stable */
export const ToolbarButton = parts.Button
/** A link in the toolbar. @stable */
export const ToolbarLink = parts.Link
/** An input in the toolbar; arrow keys move its caret until it reaches an end. @stable */
export const ToolbarInput = parts.Input
/** A line between groups of controls. @stable */
export const ToolbarSeparator = parts.Separator

/** Controls that belong together; `disabled` disables them all. @stable */
export function ToolbarGroup(handle: Handle<Parameters<typeof parts.Group>[0]["props"]>) {
  return () => {
    const { children, ...props } = handle.props
    const content = (state: ToolbarGroupState): RemixNode => (
      <ToolbarGroupContext.Provider value={state.disabled}>
        {typeof children === "function" ? children(state) : children}
      </ToolbarGroupContext.Provider>
    )
    return <parts.Group {...props}>{content}</parts.Group>
  }
}

export { createToolbarController } from "@ui-sdk/core/toolbar"
export type * from "@ui-sdk/core/toolbar"
