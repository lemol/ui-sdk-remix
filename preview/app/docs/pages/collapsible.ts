import { CollapsibleDemo } from "../../demos/public/collapsible/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "collapsible/collapsible.css",
  examples: [{ title: "Basic", component: CollapsibleDemo, file: "collapsible/basic.tsx" }],
  composition: `<Collapsible>
  <CollapsibleTrigger />
  <CollapsiblePanel />
</Collapsible>`,
  keyboard: [["Enter Space", "Opens or closes the panel."]],
  notes:
    "Children, class and style can be functions of state, like the trigger's label here. A closed panel isn't rendered unless `keepMounted` or `hiddenUntilFound` is set.",
})
