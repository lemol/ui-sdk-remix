import { CollapsibleDemo } from "../../demos/public/collapsible/basic.tsx"
import { CollapsibleMixins } from "../../demos/public/collapsible/mixins.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: CollapsibleDemo, file: "collapsible/basic.tsx" },
    {
      title: "The Remix way: mixins",
      description:
        "Mixins on your own elements. The trigger's label reads the instance with `collapsible.read(handle)`, which renders it again when `open` changes. The closed panel stays in the page, hidden.",
      component: CollapsibleMixins,
      file: "collapsible/mixins.tsx",
    },
  ],
  composition: `<Collapsible>
  <CollapsibleTrigger />
  <CollapsiblePanel />
</Collapsible>`,
  keyboard: [["Enter Space", "Opens or closes the panel."]],
  notes:
    "Children, class and style can be functions of state, like the trigger's label here. A closed panel isn't rendered unless `keepMounted` or `hiddenUntilFound` is set.",
})
