import { AccordionDemo } from "../../demos/public/accordion/basic.tsx"
import { AccordionMultiple } from "../../demos/public/accordion/multiple.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "accordion/accordion.css",
  examples: [
    { title: "Basic", component: AccordionDemo, file: "accordion/basic.tsx" },
    {
      title: "Multiple and disabled",
      description: "With multiple, several sections stay open at once. A disabled item can't be opened.",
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
