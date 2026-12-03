import { ToggleDemo } from "../../demos/public/toggle/basic.tsx"
import { ToggleGroupDemo } from "../../demos/public/toggle/group.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "toggle/toggle.css",
  examples: [
    {
      title: "Basic",
      description: "A toggle stays pressed until it's pressed again, and says so with aria-pressed and data-pressed.",
      component: ToggleDemo,
      file: "toggle/basic.tsx",
    },
    {
      title: "Groups",
      description:
        "A ToggleGroup shares one value between its toggles: one pressed at a time, like the alignment, or several with multiple, like the formatting. Each group is one Tab stop; arrow keys move inside it.",
      component: ToggleGroupDemo,
      file: "toggle/group.tsx",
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
