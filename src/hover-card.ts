import { hoverCard as hoverCardPrimitive } from "@ui-sdk/core/hover-card"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The hover card, the Remix way: `hoverCard.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const hoverCard = createMixins(hoverCardPrimitive)

const parts = createParts(hoverCard, { trigger: "a", content: "div", arrow: "div" })

/**
 * A card that previews what a link leads to, shown on hover and focus. The
 * root renders no element, and the content goes into the browser's top
 * layer as it opens.
 * @stable
 */
export const HoverCard = parts.Root
/** The link the card previews. Given the root's `controller`, it works outside the root too. @stable */
export const HoverCardTrigger = parts.Trigger
/** The card itself, positioned by `side`, `align` and their offsets. @stable */
export const HoverCardContent = parts.Content
/** An arrow that points at the trigger. @stable */
export const HoverCardArrow = parts.Arrow

export { createHoverCardController } from "@ui-sdk/core/hover-card"
export type * from "@ui-sdk/core/hover-card"
