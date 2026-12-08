import { PopoverDemo } from "../../demos/public/popover/basic.tsx"
import { PopoverPlacement } from "../../demos/public/popover/placement.tsx"
import { NativePopoverDemo } from "../../demos/public/popover/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: PopoverDemo, file: "popover/basic.tsx" },
    {
      title: "Placement",
      description:
        "`popover.content({ side })` picks where the popover opens, and it flips to the other side when there isn't room.",
      component: PopoverPlacement,
      file: "popover/placement.tsx",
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
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "An element with `popover`, opened by its trigger through `popovertarget`, before the page hydrates too. The browser puts it in the top layer, closes it on Escape and on a press outside, and returns the focus. CSS anchor positioning places it against the trigger and flips it where it doesn't fit.",
        component: NativePopoverDemo,
        file: "popover/native.tsx",
      },
    ],
    styles: "popover/native.css",
    composition: `<Popover>
  <PopoverTrigger />
  <PopoverContent>
    <PopoverTitle />
    <PopoverDescription />
    <PopoverClose />
  </PopoverContent>
</Popover>`,
    notes: "There's no Arrow or Backdrop part. A browser without anchor positioning shows the popover in the middle of the viewport.",
  },
})
