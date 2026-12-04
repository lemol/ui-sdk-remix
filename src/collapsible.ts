import { collapsible as collapsiblePrimitive } from "@ui-sdk/core/collapsible"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The collapsible, the Remix way: `collapsible.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const collapsible = createMixins(collapsiblePrimitive)

const parts = createParts(collapsible, { root: "div", trigger: "button", panel: "div" })

/** A panel its trigger shows and hides. @stable */
export const Collapsible = parts.Root
/** The button that opens and closes the panel. @stable */
export const CollapsibleTrigger = parts.Trigger
/** The content the trigger shows and hides. @stable */
export const CollapsiblePanel = parts.Panel

export { createCollapsibleController } from "@ui-sdk/core/collapsible"
export type * from "@ui-sdk/core/collapsible"
