import { accordion as accordionPrimitive } from "@ui-sdk/core/accordion"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The accordion, the Remix way: `accordion.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const accordion = createMixins(accordionPrimitive)

const parts = createParts(accordion, {
  root: "div",
  item: "div",
  header: "h3",
  trigger: "button",
  panel: "div",
})

/** A stack of sections, each with a heading that opens its panel. @stable */
export const Accordion = parts.Root
/** One section. Its `value` names it in the accordion's `value`. @stable */
export const AccordionItem = parts.Item
/** The heading around a section's trigger. @stable */
export const AccordionHeader = parts.Header
/** The button that opens and closes its section. @stable */
export const AccordionTrigger = parts.Trigger
/** A section's content. @stable */
export const AccordionPanel = parts.Panel

export { createAccordionController } from "@ui-sdk/core/accordion"
export type * from "@ui-sdk/core/accordion"
