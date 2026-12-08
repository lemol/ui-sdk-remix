import { hintController, nativeHint, type HintChangeOptions, type HintController, type HintOpenChangeReason, type HintOptions } from "../internal/native-hint.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why a native hover card opened or closed, like a tooltip. @stable */
export type HoverCardOpenChangeReason = HintOpenChangeReason
/** The reason and the event to report with a change. @stable */
export type HoverCardChangeOptions = HintChangeOptions
/** Opens, closes and inspects a native hover card from outside it. Pass it as the `controller` option. @stable */
export type HoverCardController = HintController
/** The options a native hover card takes. `delay` is 600 and `closeDelay` 300 unless given. @stable */
export type HoverCardOptions = HintOptions

/** Creates a controller for a native hover card. @stable */
export const createHoverCardController = (): HoverCardController => hintController()

const hoverCardPrimitive = nativeHint("hover-card", { delay: 600, closeDelay: 300, side: "bottom" })

/**
 * The native hover card: a preview of what a link leads to, in a
 * `popover="hint"` the browser shows when the link gets interest, through
 * `interestfor`, and places with CSS anchor positioning. It describes its
 * trigger, so it only holds what the page behind the link also says.
 * `hoverCard.Context` reports and controls it, each part is a mixin on an
 * element you write, and changes are DOM events.
 * @stable
 */
export const hoverCard = createMixins(hoverCardPrimitive)

const parts = createParts(hoverCard, { trigger: "a", content: "div" })

/** A preview for a link. The root renders no element. @stable */
export const HoverCard = parts.Root
/** The link the card previews: `interestfor` on the card's id. @stable */
export const HoverCardTrigger = parts.Trigger
/** The card itself, a `popover="hint"`, placed by `side`, `align` and their offsets. @stable */
export const HoverCardContent = parts.Content
