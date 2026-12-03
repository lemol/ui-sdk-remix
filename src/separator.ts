import { separator } from "@ui-sdk/core/separator"
import { createParts } from "./primitive.tsx"

const parts = createParts(separator, { root: "div" })

/** A line between groups of content, with `role="separator"` unless `decorative`. @stable */
export const Separator = parts.Root

export type * from "@ui-sdk/core/separator"
