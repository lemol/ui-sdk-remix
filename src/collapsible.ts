import { collapsible } from "@ui-sdk/core/collapsible"
import { createParts } from "./primitive.tsx"

const parts = createParts(collapsible, { root: "div", trigger: "button", panel: "div" })

/** A panel its trigger shows and hides. @stable */
export const Collapsible = parts.Root
/** The button that opens and closes the panel. @stable */
export const CollapsibleTrigger = parts.Trigger
/** The content the trigger shows and hides. @stable */
export const CollapsiblePanel = parts.Panel

export { createCollapsibleController } from "@ui-sdk/core/collapsible"
export type * from "@ui-sdk/core/collapsible"
