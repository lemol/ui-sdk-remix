import type { OptionsOf } from "@ui-sdk/core"
import { menubar as menubarPrimitive } from "@ui-sdk/core/menubar"
import type { Handle } from "remix/component"
import { MenubarContext } from "./internal/menus-context.ts"
import { createMixins, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

/**
 * The menubar, the Remix way: `menubar.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below render the same behavior. @stable
 */
export const menubar = createMixins(menubarPrimitive)

export type MenubarProps = OptionsOf<typeof menubarPrimitive> & PartProps<"div">

/**
 * A row of menus, like an app's File and Edit menus. Menus inside it join
 * it: arrow keys move between their triggers, and once one is open, moving
 * opens the next.
 * @stable
 */
export function Menubar(handle: Handle<MenubarProps>) {
  const bar = usePrimitive(handle, menubarPrimitive, () => {
    const { orientation, loop, disabled, controller, debug } = handle.props
    return { orientation, loop, disabled, controller, debug }
  })
  const root = usePart(handle, bar, "root", "div")
  return () => {
    const { orientation: _o, loop: _l, disabled: _d, controller: _c, debug: _debug, ...props } = handle.props
    return <MenubarContext.Provider value={bar}>{root.render({}, props)}</MenubarContext.Provider>
  }
}

export { createMenubarController } from "@ui-sdk/core/menubar"
export type * from "@ui-sdk/core/menubar"
