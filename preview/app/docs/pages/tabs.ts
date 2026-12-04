import { TabsDemo } from "../../demos/public/tabs/basic.tsx"
import { TabsMixins } from "../../demos/public/tabs/mixins.tsx"
import { TabsVertical } from "../../demos/public/tabs/vertical.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "`tabs.tab({ value })` and `tabs.panel({ value })` on your own buttons and panels, under `tabs.Context`. A panel that isn't selected stays in the page, hidden.",
      component: TabsDemo,
      file: "tabs/basic.tsx",
    },
    {
      title: "Vertical, controlled, manual activation",
      description:
        "`orientation=\"vertical\"` moves with the up and down arrows. With `activation=\"manual\"`, arrows only move focus, and Enter or Space selects. `tabs.tab({ value, disabled })` makes a tab that's skipped. `tabs.Context` takes a controlled `value` and an `onValueChange` callback.",
      component: TabsVertical,
      file: "tabs/vertical.tsx",
    },
    {
      title: "Every change, with its reason",
      description:
        "A `tabs.onValueChange()` listener on the root hears each change as a bubbling, cancelable DOM event, with the value, the reason and the source. `css()` underlines the selected tab from `aria-selected`.",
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
    "A controlled value follows the parent: change it in `tabs.Context`'s `onValueChange` and call `handle.update()`, as in the vertical example. To only listen, mix `tabs.onValueChange(handler)` into an element around the tabs.",
})
