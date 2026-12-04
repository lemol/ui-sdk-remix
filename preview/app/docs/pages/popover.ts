import { PopoverDemo } from "../../demos/public/popover/basic.tsx"
import { PopoverMixins } from "../../demos/public/popover/mixins.tsx"
import { PopoverPlacement } from "../../demos/public/popover/placement.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: PopoverDemo, file: "popover/basic.tsx" },
    {
      title: "Placement",
      description: "side picks where the popover opens, and it flips to the other side when there isn't room.",
      component: PopoverPlacement,
      file: "popover/placement.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Mixins on your own elements. A slot's props, like the content's `sideOffset`, are the mixin's argument.",
      component: PopoverMixins,
      file: "popover/mixins.tsx",
    },
  ],
  composition: `<Popover>
  <PopoverTrigger />
  <PopoverContent>
    <PopoverArrow />
    <PopoverTitle />
    <PopoverDescription />
    <PopoverClose />
  </PopoverContent>
</Popover>`,
  keyboard: [
    ["Enter Space", "Opens or closes the popover from its trigger."],
    ["Tab", "Moves focus through the popover's content."],
    ["Escape", "Closes the popover and returns focus to the trigger."],
  ],
})
