import { TooltipDemo } from "../../demos/public/tooltip/basic.tsx"
import { TooltipDescription } from "../../demos/public/tooltip/description.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "tooltip/tooltip.css",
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
