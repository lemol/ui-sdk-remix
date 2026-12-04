import { separator as separatorPrimitive } from "@ui-sdk/core/separator"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The separator, the Remix way: `separator.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const separator = createMixins(separatorPrimitive)

const parts = createParts(separator, { root: "div" })

/** A line between groups of content, with `role="separator"` unless `decorative`. @stable */
export const Separator = parts.Root

export type * from "@ui-sdk/core/separator"
