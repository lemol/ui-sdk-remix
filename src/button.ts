import { button } from "@ui-sdk/core/button"
import { createParts } from "./primitive.tsx"

const parts = createParts(button, { root: "button" })

/**
 * A button, or a link or any element that acts as one through `render`.
 * `action` runs when it's pressed; return a Promise to make it pending until
 * it settles: it gets `aria-busy` and `data-pending`, keeps focus and ignores
 * presses meanwhile, so a form can't submit twice.
 * @stable
 */
export const Button = parts.Root

export type { ButtonActionDetails, ButtonApi, ButtonOptions, ButtonPrimitive, ButtonState } from "@ui-sdk/core/button"
