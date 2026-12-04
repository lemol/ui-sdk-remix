import { carousel as carouselPrimitive } from "@ui-sdk/core/carousel"
import type { Handle, RemixNode } from "remix/component"
import { controllerTarget, createMixins, createParts, nearest, renderElement } from "./primitive.tsx"

/**
 * The carousel, the Remix way: `carousel.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const carousel = createMixins(carouselPrimitive)

const parts = createParts(carousel, {
  root: "div",
  viewport: "div",
  content: "div",
  item: "div",
  previous: "button",
  next: "button",
  "indicator-group": "div",
  indicator: "button",
  "play-toggle": "button",
})

/**
 * A row of slides that scrolls a page at a time, by buttons, keyboard,
 * dragging or autoplay. Give it `controller` to drive it, or to render its
 * buttons elsewhere.
 * @stable
 */
export const Carousel = parts.Root
/** The scrolling window over the slides. @stable */
export const CarouselViewport = parts.Viewport
/** The track that holds the slides. @stable */
export const CarouselContent = parts.Content
/** One slide. @stable */
export const CarouselItem = parts.Item

type Connectable = { controller?: object; render?: (props: any, state: any) => RemixNode; [key: string]: any }

/**
 * A part that may be rendered outside its carousel, linked by `controller`:
 * until the carousel is there it renders a plain element with this state.
 */
function connected<P extends (handle: Handle<any>) => () => RemixNode>(Part: P, tag: string, unconnected: object, name: string): P {
  function Connected(handle: Handle<Connectable>) {
    return () => {
      const { controller, render, ...rest } = handle.props
      if (controller && !controllerTarget(handle, controller)) {
        return renderElement(tag, tag === "button" ? { type: "button", ...rest } : rest, render, unconnected)
      }
      return <Part {...(handle.props as any)} />
    }
  }
  Object.defineProperty(Connected, "name", { value: name })
  return Connected as unknown as P
}

/** Scrolls to the previous page. Disabled at the start unless it loops. @stable */
export const CarouselPrevious = connected(parts.Previous, "button", { disabled: true }, "CarouselPrevious")
/** Scrolls to the next page. Disabled at the end unless it loops. @stable */
export const CarouselNext = connected(parts.Next, "button", { disabled: true }, "CarouselNext")
/** Holds a button per page, as tabs. @stable */
export const CarouselIndicatorGroup = connected(
  parts.IndicatorGroup,
  "div",
  { page: 1, pageCount: null },
  "CarouselIndicatorGroup",
)
/** Starts and stops autoplay. @stable */
export const CarouselPlayToggle = connected(
  parts.PlayToggle,
  "button",
  { playing: false, paused: false },
  "CarouselPlayToggle",
)

/** Scrolls to its `page`. Outside a carousel it renders a plain, unselected button. @stable */
export function CarouselIndicator(handle: Handle<Parameters<typeof parts.Indicator>[0]["props"]>) {
  return () => {
    if (!nearest(handle, carouselPrimitive)) {
      const { page, render, ...rest } = handle.props as Connectable
      return renderElement("button", { type: "button", ...rest }, render, { page: page ?? 0, selected: false })
    }
    return <parts.Indicator {...handle.props} />
  }
}

export { createCarouselController } from "@ui-sdk/core/carousel"
export type * from "@ui-sdk/core/carousel"
