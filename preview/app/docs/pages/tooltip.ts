import { TooltipMixins } from "../../demos/public/tooltip/mixins.tsx"
import { TooltipDemo } from "../../demos/public/tooltip/basic.tsx"
import { TooltipDescription } from "../../demos/public/tooltip/description.tsx"
import { NativeTooltipDemo } from "../../demos/public/tooltip/native.tsx"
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
      title: "Keyboard shortcut",
      description:
        "`tooltip.Context shortcut=\"mod+s\"` gives the trigger `aria-keyshortcuts`, and a small reader shows `tooltip.read(handle).slotState(\"shortcut\").text` inside `tooltip.shortcut()`.",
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
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "An element with `popover=\"hint\"` that its trigger names through `interestfor`: the browser shows it when the pointer rests on the trigger or the keyboard reaches it, and a hint never closes another popover. With `type=\"label\"` the tooltip is the button's name.",
        component: NativeTooltipDemo,
        file: "tooltip/native.tsx",
      },
    ],
    styles: "tooltip/native.css",
    composition: `<Tooltip>
  <TooltipTrigger />
  <TooltipContent />
</Tooltip>`,
    notes: "There's no Arrow part. Where the browser has no `interestfor`, the parts show the hint themselves, on hover and on focus.",
  },
})
