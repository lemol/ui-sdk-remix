import { TooltipMixins } from "../../demos/public/tooltip/mixins.tsx"
import { TooltipDemo } from "../../demos/public/tooltip/basic.tsx"
import { TooltipDescription } from "../../demos/public/tooltip/description.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Icon buttons",
      description: "An icon button has no name of its own, so the tooltip names it: screen readers announce “Bold”.",
      component: TooltipDemo,
      file: "tooltip/basic.tsx",
    },
    {
      title: "Describing a control",
      description: "A button that already has a name gets the tooltip as its description instead.",
      component: TooltipDescription,
      file: "tooltip/description.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "An icon button's tooltip with a keyboard hint: `tooltip.Context shortcut=\"mod+s\"` gives the trigger `aria-keyshortcuts`, and a small reader shows `tooltip.read(handle).slotState(\"shortcut\").text` inside `tooltip.shortcut()`.",
      component: TooltipMixins,
      file: "tooltip/mixins.tsx",
    },
  ],
  composition: `<Tooltip>
  <TooltipTrigger />
  <TooltipContent>
    <TooltipArrow />
  </TooltipContent>
</Tooltip>`,
  keyboard: [
    ["Tab", "Focusing the trigger shows the tooltip."],
    ["Escape", "Hides the tooltip."],
  ],
})
