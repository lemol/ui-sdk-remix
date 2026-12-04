import { scrollArea as scrollAreaPrimitive } from "@ui-sdk/core/scroll-area"
import type { Handle } from "remix/component"
import { createContext, createMixins, createParts, usePart, type PartProps } from "./primitive.tsx"

/**
 * The scroll area, the Remix way: `scrollArea.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const scrollArea = createMixins(scrollAreaPrimitive)

const parts = createParts(scrollArea, {
  root: "div",
  viewport: "div",
  content: "div",
  corner: "div",
  "scroll-to-end": "button",
})

type Orientation = "vertical" | "horizontal"

const OrientationContext = createContext<Orientation>("UiSdkScrollAreaOrientation")

/**
 * A scrolling area with custom scrollbars over native scrolling, so
 * keyboard, wheel and touch scrolling stay the browser's.
 * @stable
 */
export const ScrollArea = parts.Root
/** The element that scrolls. @stable */
export const ScrollAreaViewport = parts.Viewport
/** The content inside the viewport. @stable */
export const ScrollAreaContent = parts.Content

/** A scrollbar for one axis, `vertical` unless given `orientation`. @stable */
export function ScrollAreaScrollbar(handle: Handle<PartProps<"div"> & { orientation?: Orientation }>) {
  const scrollbar = usePart(handle, scrollAreaPrimitive, "scrollbar", "div")
  return () => {
    const { orientation = "vertical", ...props } = handle.props
    return (
      <OrientationContext.Provider value={orientation}>
        {scrollbar.render({ id: orientation, orientation } as never, props as never)}
      </OrientationContext.Provider>
    )
  }
}

/** The scrollbar's thumb, sized and placed by the scroll position. @stable */
export function ScrollAreaThumb(handle: Handle<PartProps<"div">>) {
  const thumb = usePart(handle, scrollAreaPrimitive, "thumb", "div")
  return () => {
    const orientation = OrientationContext.get(handle) ?? "vertical"
    return thumb.render({ id: orientation, orientation } as never, handle.props as never)
  }
}

/** Where the scrollbars meet. @stable */
export const ScrollAreaCorner = parts.Corner
/** Scrolls to the end, shown while the area isn't there. @stable */
export const ScrollAreaScrollToEnd = parts.ScrollToEnd

export { createScrollAreaController } from "@ui-sdk/core/scroll-area"
export type * from "@ui-sdk/core/scroll-area"
