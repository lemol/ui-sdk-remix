import { hintController, nativeHint, type HintChangeOptions, type HintController, type HintOpenChangeReason, type HintOptions } from "../internal/native-hint.ts"
import { createMixins, createParts } from "../primitive.tsx"

/**
 * Why a native tooltip opened or closed: the pointer came to rest on its
 * trigger or left, focus came to the trigger or left, Escape or a press
 * elsewhere dismissed it, or a controller, an `api` call or a script changed it.
 * @stable
 */
export type TooltipOpenChangeReason = HintOpenChangeReason
/** The reason and the event to report with a change. @stable */
export type TooltipChangeOptions = HintChangeOptions
/** Opens, closes and inspects a native tooltip from outside it. Pass it as the `controller` option. @stable */
export type TooltipController = HintController
/** The options a native tooltip takes, as props on its `Context` or its root component. @stable */
export type TooltipOptions = HintOptions

/** Creates a controller for a native tooltip. @stable */
export const createTooltipController = (): TooltipController => hintController()

const tooltipPrimitive = nativeHint("tooltip", { delay: 600, closeDelay: 0, side: "top" })

/**
 * The native tooltip: a `popover="hint"` the browser shows when its trigger
 * gets interest, from the pointer or from focus, through `interestfor`, and
 * places with CSS anchor positioning. `tooltip.Context` reports and controls
 * it, each part is a mixin on an element you write, and changes are DOM
 * events. Where a browser shows no interest by itself, the trigger does once
 * it's hydrated.
 * @stable
 */
export const tooltip = createMixins(tooltipPrimitive)

const parts = createParts(tooltip, { trigger: "button", content: "div" })

/** A hint for a button or a link. The root renders no element. @stable */
export const Tooltip = parts.Root
/** The button or link the tooltip describes: `interestfor` on the tooltip's id. @stable */
export const TooltipTrigger = parts.Trigger
/** The tooltip itself, a `popover="hint"`, placed by `side`, `align` and their offsets. @stable */
export const TooltipContent = parts.Content
