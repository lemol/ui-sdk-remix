import { drawer as drawerPrimitive } from "@ui-sdk/core/drawer"
import { sheetContent, shortcutParts } from "./internal/menus-popup.tsx"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The drawer, the Remix way: `drawer.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const drawer = createMixins(drawerPrimitive)

const parts = createParts(drawer, {
  trigger: "button",
  backdrop: "div",
  content: "div",
  handle: "button",
  title: "h2",
  description: "p",
  close: "button",
  outlet: "div",
  shortcut: "span",
})

const shortcuts = shortcutParts(drawerPrimitive, "Drawer", parts.Trigger)

/**
 * A panel that slides in from an edge of the screen, and can be swiped
 * away. The root renders no element; the content goes into the browser's
 * top layer as it opens.
 * @stable
 */
export const Drawer = parts.Root
/** The button that opens the drawer. Given the root's `controller`, it works outside the root too. @stable */
export const DrawerTrigger = shortcuts.Trigger as typeof parts.Trigger
/** The layer behind the drawer. @stable */
export const DrawerBackdrop = parts.Backdrop
/** The drawer itself, which scrolls in a viewport of its own. @stable */
export const DrawerContent = sheetContent(drawerPrimitive, parts.Content) as typeof parts.Content
/** A grip to drag the drawer by, and a button that steps it between snap points. @stable */
export const DrawerHandle = parts.Handle
/** The drawer's title, which names it. @stable */
export const DrawerTitle = parts.Title
/** The drawer's description. @stable */
export const DrawerDescription = parts.Description
/** A button that closes the drawer. @stable */
export const DrawerClose = parts.Close
/** A keyboard shortcut's keys, as text: the trigger's `shortcut` unless given its own. @stable */
export const DrawerShortcut = shortcuts.Shortcut as typeof parts.Shortcut
/**
 * The page content behind the drawer, which it moves or scales as the
 * drawer opens. Given the root's `controller`, it works outside the root too.
 * @stable
 */
export const DrawerOutlet = parts.Outlet

export { createDrawerController, sheetPhysics } from "@ui-sdk/core/drawer"
export type * from "@ui-sdk/core/drawer"
