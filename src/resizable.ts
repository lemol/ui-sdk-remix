import { resizable } from "@ui-sdk/core/resizable"
import { createParts } from "./primitive.tsx"

const parts = createParts(resizable, { root: "div", panel: "div", handle: "div" })

/** Panels that share a space, resized by dragging or with the keyboard. @stable */
export const Resizable = parts.Root
/** One panel. @stable */
export const ResizablePanel = parts.Panel
/** The handle between two panels. @stable */
export const ResizableHandle = parts.Handle

export { createResizableController, resizableStorageKey } from "@ui-sdk/core/resizable"
export type * from "@ui-sdk/core/resizable"
