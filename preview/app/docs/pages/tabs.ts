import { TabsDemo } from "../../demos/public/tabs/basic.tsx"
import { TabsMixins } from "../../demos/public/tabs/mixins.tsx"
import { TabsVertical } from "../../demos/public/tabs/vertical.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: TabsDemo, file: "tabs/basic.tsx" },
    {
      title: "Vertical, controlled, manual activation",
      description:
        "orientation=\"vertical\" moves with the up and down arrows. With activation=\"manual\", arrows only move focus, and Enter or Space selects. A disabled tab is skipped.",
      component: TabsVertical,
      file: "tabs/vertical.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Your own elements, each made a part by a mixin under `tabs.Context`. Changes arrive as a bubbling `ui-sdk:tabs-value-change` event, which `tabs.onValueChange()` listens for, with the value, the reason and the source. `css()` styles the selected tab from `aria-selected`.",
      component: TabsMixins,
      file: "tabs/mixins.tsx",
    },
  ],
  composition: `<Tabs>
  <TabsList>
    <TabsTab value="…" />
    <TabsIndicator />
  </TabsList>
  <TabsPanel value="…" />
</Tabs>`,
  keyboard: [
    ["ArrowLeft ArrowRight", "Moves to the previous or next tab, and selects it unless activation is manual."],
    ["Home End", "Moves to the first or last tab."],
    ["Enter Space", "Selects the focused tab, with manual activation."],
    ["Tab", "Moves from the tab list into the selected panel."],
  ],
  notes:
    "A controlled value follows the parent: change it in `onValueChange` and call `handle.update()`, as in the vertical example.",
})
