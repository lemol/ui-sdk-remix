import { label } from "@ui-sdk/core/label"
import { createParts } from "./primitive.tsx"

const parts = createParts(label, { root: "label" })

/** A label that doesn't select its text on a double click. @stable */
export const Label = parts.Root

export type * from "@ui-sdk/core/label"
