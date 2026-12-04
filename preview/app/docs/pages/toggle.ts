import { ToggleMixins } from "../../demos/public/toggle/mixins.tsx"
import { ToggleDemo } from "../../demos/public/toggle/basic.tsx"
import { ToggleGroupDemo } from "../../demos/public/toggle/group.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "A button made a toggle by `toggle.root()` stays pressed until it's pressed again, and says so with aria-pressed and data-pressed.",
      component: ToggleDemo,
      file: "toggle/basic.tsx",
    },
    {
      title: "Groups",
      description:
        "A `toggleGroup.Context` shares one value between its toggles: one pressed at a time, like the alignment, or several with multiple, like the formatting. Each toggle joins the group by `toggle.Context`'s `group` option, a getter of the group's api read with `toggleGroup.read(handle)`. Each group is one Tab stop; arrow keys move inside it.",
      component: ToggleGroupDemo,
      file: "toggle/group.tsx",
    },
    {
      title: "Channel actions",
      description:
        "Two independent toggles, each in its own `toggle.Context`, styled from `[aria-pressed]` with `css()`. `toggle.onPressedChange()` hears each press and updates the channel's status.",
      component: ToggleMixins,
      file: "toggle/mixins.tsx",
    },
  ],
  composition: `<ToggleGroup>
  <Toggle value="…">
    <ToggleIcon />
  </Toggle>
</ToggleGroup>`,
  keyboard: [
    ["Space Enter", "Presses or unpresses the focused toggle."],
    ["ArrowRight ArrowLeft", "In a group, moves focus to the next or previous toggle."],
    ["Home End", "In a group, moves focus to the first or last toggle."],
  ],
})
