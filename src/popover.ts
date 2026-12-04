import { popover as popoverPrimitive } from "@ui-sdk/core/popover"
import { sheetContent, shortcutParts } from "./internal/menus-popup.tsx"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The popover, the Remix way: `popover.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const popover = createMixins(popoverPrimitive)

const parts = createParts(popover, {
  trigger: "button",
  content: "div",
  title: "h2",
  description: "p",
  close: "button",
  arrow: "div",
  shortcut: "span",
})

const shortcuts = shortcutParts(popoverPrimitive, "Popover", parts.Trigger)

/**
 * Content that opens from a trigger, positioned next to it. The root renders
 * no element. Content renders where it's written and goes into the browser's
 * top layer as it opens, so no portal is needed.
 * @stable
 */
export const Popover = parts.Root
/**
 * The button that opens and closes the popover. Given the root's
 * `controller`, it works outside the root too.
 * @stable
 */
export const PopoverTrigger = shortcuts.Trigger as typeof parts.Trigger
/**
 * The popover itself, positioned by `side`, `align` and their offsets. Shown
 * as a sheet, it scrolls in a viewport of its own.
 * @stable
 */
export const PopoverContent = sheetContent(popoverPrimitive, parts.Content) as typeof parts.Content
/** The popover's title, which names it. @stable */
export const PopoverTitle = parts.Title
/** The popover's description. @stable */
export const PopoverDescription = parts.Description
/** A button that closes the popover. @stable */
export const PopoverClose = parts.Close
/** An arrow that points at the trigger. @stable */
export const PopoverArrow = parts.Arrow
/** A keyboard shortcut's keys, as text: the trigger's `shortcut` unless given its own. @stable */
export const PopoverShortcut = shortcuts.Shortcut as typeof parts.Shortcut

export { createPopoverController } from "@ui-sdk/core/popover"
export type * from "@ui-sdk/core/popover"
