import { resizable as resizablePrimitive } from "@ui-sdk/core/resizable"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The resizable, the Remix way: `resizable.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const resizable = createMixins(resizablePrimitive)

const parts = createParts(resizable, { root: "div", panel: "div", handle: "div" })

/** Panels that share a space, resized by dragging or with the keyboard. @stable */
export const Resizable = parts.Root
/** One panel. @stable */
export const ResizablePanel = parts.Panel
/** The handle between two panels. @stable */
export const ResizableHandle = parts.Handle

export { createResizableController, resizableStorageKey } from "@ui-sdk/core/resizable"
export type * from "@ui-sdk/core/resizable"
