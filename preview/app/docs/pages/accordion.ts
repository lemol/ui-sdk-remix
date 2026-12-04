import { AccordionDemo } from "../../demos/public/accordion/basic.tsx"
import { AccordionMultiple } from "../../demos/public/accordion/multiple.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "Each item is an `accordion.ItemContext`, like `@remix-run/ui`'s, so the `accordion.header()`, `accordion.trigger()` and `accordion.panel()` mixins inside know which item they belong to. Closed panels stay in the page, hidden.",
      component: AccordionDemo,
      file: "accordion/basic.tsx",
    },
    {
      title: "Multiple and disabled",
      description: "With `multiple` on `accordion.Context`, several sections stay open at once. An item whose `ItemContext` is `disabled` can't be opened.",
      component: AccordionMultiple,
      file: "accordion/multiple.tsx",
    },
  ],
  composition: `<Accordion>
  <AccordionItem value="…">
    <AccordionHeader>
      <AccordionTrigger />
    </AccordionHeader>
    <AccordionPanel />
  </AccordionItem>
</Accordion>`,
  keyboard: [
    ["Enter Space", "Opens or closes the focused section."],
    ["ArrowDown ArrowUp", "Moves focus to the next or previous trigger."],
    ["Home End", "Moves focus to the first or last trigger."],
  ],
})
