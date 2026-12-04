import { CollapsibleDemo } from "../../demos/public/collapsible/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "The trigger's label is a reader: `collapsible.read(handle)` in its render, which renders it again when `open` changes. Another reader renders the panel only while `present(\"panel\")` is true.",
      component: CollapsibleDemo,
      file: "collapsible/basic.tsx",
    },
  ],
  composition: `<Collapsible>
  <CollapsibleTrigger />
  <CollapsiblePanel />
</Collapsible>`,
  keyboard: [["Enter Space", "Opens or closes the panel."]],
  notes:
    "A mixin can't remove its element, so a closed panel stays in the page with `hidden`, and `hiddenUntilFound` lets the browser's find-in-page open it. To leave a closed panel out of the page, render it conditionally from `collapsible.read(handle).present(\"panel\")`, as here.",
})
