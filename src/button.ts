import { button as buttonPrimitive } from "@ui-sdk/core/button"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The button, the Remix way: `button.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const button = createMixins(buttonPrimitive)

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
