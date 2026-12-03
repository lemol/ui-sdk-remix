import { accordion } from "@ui-sdk/core/accordion"
import { createParts } from "./primitive.tsx"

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
