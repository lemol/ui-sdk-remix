import { label as labelPrimitive } from "@ui-sdk/core/label"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The label, the Remix way: `label.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const label = createMixins(labelPrimitive)

const parts = createParts(label, { root: "label" })

/** A label that doesn't select its text on a double click. @stable */
export const Label = parts.Root

export type * from "@ui-sdk/core/label"
