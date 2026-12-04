import { tooltip as tooltipPrimitive } from "@ui-sdk/core/tooltip"
import { shortcutParts } from "./internal/menus-popup.tsx"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The tooltip, the Remix way: `tooltip.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const tooltip = createMixins(tooltipPrimitive)

const parts = createParts(tooltip, { trigger: "button", content: "div", arrow: "div", shortcut: "span" })

const shortcuts = shortcutParts(tooltipPrimitive, "Tooltip", parts.Trigger, { inherits: false })

/**
 * A short label shown on hover and focus. The root renders no element, and
 * the content goes into the browser's top layer as it opens.
 * @stable
 */
export const Tooltip = parts.Root
/**
 * The element the tooltip describes. Given the root's `controller`, it works
 * outside the root too.
 * @stable
 */
export const TooltipTrigger = shortcuts.Trigger as typeof parts.Trigger
/** The tooltip itself. @stable */
export const TooltipContent = parts.Content
/** An arrow that points at the trigger. @stable */
export const TooltipArrow = parts.Arrow
/**
 * The tooltip's keyboard shortcut, from the root's `shortcut` unless given
 * its own, as text. Renders nothing in a trigger not yet connected to its root.
 * @stable
 */
export const TooltipShortcut = shortcuts.Shortcut as typeof parts.Shortcut

export { createTooltipController } from "@ui-sdk/core/tooltip"
export type * from "@ui-sdk/core/tooltip"
