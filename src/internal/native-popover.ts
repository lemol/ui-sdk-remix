/**
 * What the native parts that open in a `[popover]` share: where it sits
 * against its trigger, in CSS, and how the element is asked to show and hide.
 */
import { type Align, type Side, css, position } from "@ui-sdk/core"
import { afterAnimations, settleLater, supportsAnchors } from "./native.ts"

/** Where a native popover sits against its trigger. */
export type Placement = {
  /** Which side of the trigger it opens on. It flips to the other side when there isn't room. */
  side?: Side
  /** How it lines up with the trigger along that side. `start` and `end` follow the reading direction. */
  align?: Align
  /** Gap between the trigger and the popover, in pixels. */
  sideOffset?: number
  /** Shift along the trigger, in pixels, from the edge `align` names. */
  alignOffset?: number
}

/** The `Placement` props, as a slot's schema. */
export const placementProps = { side: "string", align: "string", sideOffset: "number", alignOffset: "number" } as const

// For each side: its `position-area` keyword, the span toward the end and toward
// the start of the other axis, the margin that faces the trigger, and the
// margins at the start and the end of the other axis.
const sides: Record<Side, readonly [area: string, toEnd: string, toStart: string, facing: string, start: string, end: string]> = {
  top: ["block-start", "span-inline-end", "span-inline-start", "margin-block-end", "margin-inline-start", "margin-inline-end"],
  bottom: ["block-end", "span-inline-end", "span-inline-start", "margin-block-start", "margin-inline-start", "margin-inline-end"],
  start: ["inline-start", "span-block-end", "span-block-start", "margin-inline-end", "margin-block-start", "margin-block-end"],
  end: ["inline-end", "span-block-end", "span-block-start", "margin-inline-start", "margin-block-start", "margin-block-end"],
  left: ["left", "span-bottom", "span-top", "margin-right", "margin-top", "margin-bottom"],
  right: ["right", "span-bottom", "span-top", "margin-left", "margin-top", "margin-bottom"],
}

/** The anchor's name in CSS, from the instance's id. */
export const anchorName = (id: string): string => `--${id.replace(/[^\w-]/g, "-")}`

/** A trigger's `style`: it names itself as the anchor its popover sits against. */
export const anchorStyle = (id: string): string => css({ "anchor-name": anchorName(id) })

/**
 * A popover's `style`: against its trigger, on a side, flipping where there
 * isn't room. A browser without anchor positioning drops every declaration it
 * doesn't know and keeps the popover where its own styles put it, centered.
 */
export function placementStyle(id: string, { side = "bottom", align = "center", sideOffset = 4, alignOffset = 0 }: Placement): string {
  const [area, toEnd, toStart, facing, start, end] = sides[side] ?? sides.bottom
  return css({
    "position-anchor": anchorName(id),
    "position-area": align === "center" ? area : `${area} ${align === "start" ? toEnd : toStart}`,
    "position-try-fallbacks": "flip-block, flip-inline, flip-block flip-inline",
    [facing]: sideOffset ? `${sideOffset}px` : undefined,
    [align === "end" ? end : start]: alignOffset && align !== "center" ? `${alignOffset}px` : undefined,
  })
}

/** Whether a `[popover]` is showing. */
export const isShown = (el: HTMLElement): boolean => {
  try {
    return el.matches(":popover-open")
  } catch {
    return false
  }
}

/** Shows or hides a `[popover]`, from `source` when it opens, which the platform returns focus to. */
export function setShown(el: HTMLElement, open: boolean, source?: HTMLElement): void {
  if (open === isShown(el) || !el.isConnected || !el.hasAttribute("popover")) {
    return
  }
  if (open) {
    ;(el.showPopover as (options?: { source?: HTMLElement }) => void)(source ? { source } : undefined)
  } else {
    el.hidePopover()
  }
}

/**
 * Places a showing popover from script, where CSS can't: in a browser
 * without anchor positioning. Returns the cleanup, or nothing where CSS does it.
 */
export function placeWithout(
  el: HTMLElement,
  anchor: () => HTMLElement | undefined,
  placement: () => Placement,
): (() => void) | undefined {
  if (supportsAnchors()) {
    return undefined
  }
  // The browser's own `[popover]` styles center it: positions are from the corner.
  el.style.margin = "0"
  el.style.inset = "auto"
  return position(anchor, el, () => {
    const { side = "bottom", align = "center", sideOffset = 4, alignOffset = 0 } = placement()
    return { side, align, sideOffset, alignOffset }
  })
}

/** What `followPopover` needs from the primitive whose content is a `[popover]`. */
export type PopoverHost = {
  subscribe: (listener: () => void) => () => void
  isOpen: () => boolean
  /** The platform is showing or hiding it on its own. Returns whether it may. */
  platform: (open: boolean, source: Element | null | undefined) => boolean
  /** Shows what the store holds, through the element's own methods. */
  apply: (el: HTMLElement) => void
  anchor: () => HTMLElement | undefined
  placement: () => Placement
  completed: (open: boolean) => void
}

/**
 * Keeps a `[popover]` and its primitive's store in step, both ways. The store
 * changes: the element shows or hides. The platform shows or hides it on its
 * own, for another button that names it, a script or a dismissal: the change
 * is reported. Only a showing can be stopped, so refused otherwise, or
 * controlled and not followed, the store still holds the other state a frame
 * later and the element goes back to it. Returns the cleanup.
 */
export function followPopover(el: HTMLElement, host: PopoverHost): () => void {
  let shown = isShown(el)
  let settle: (() => void) | undefined
  let unplace: (() => void) | undefined
  const follow = () => {
    host.apply(el)
    const now = isShown(el)
    if (now === shown) {
      return
    }
    shown = now
    unplace?.()
    unplace = now ? placeWithout(el, host.anchor, host.placement) : undefined
    settle?.()
    settle = afterAnimations(el, () => host.completed(shown))
  }
  follow()
  const stop = host.subscribe(follow)
  const toggling = (event: Event) => {
    if (event.target !== el) {
      return
    }
    const { newState, source } = event as ToggleEvent & { source?: Element | null }
    const open = newState === "open"
    if (host.isOpen() === open) {
      return
    }
    if (!host.platform(open, source) && event.cancelable) {
      event.preventDefault()
    }
    settleLater(follow)
  }
  // `toggle` doesn't bubble: it's heard on the popover itself.
  el.addEventListener("beforetoggle", toggling)
  el.addEventListener("toggle", follow)
  return () => {
    el.removeEventListener("beforetoggle", toggling)
    el.removeEventListener("toggle", follow)
    unplace?.()
    settle?.()
    stop()
  }
}
