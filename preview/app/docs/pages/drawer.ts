import { DrawerMixins } from "../../demos/public/drawer/mixins.tsx"
import { DrawerDemo } from "../../demos/public/drawer/basic.tsx"
import { DrawerSide } from "../../demos/public/drawer/side.tsx"
import { NativeDrawerDemo } from "../../demos/public/drawer/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: DrawerDemo, file: "drawer/basic.tsx" },
    {
      title: "From the side",
      description: "`side` on `drawer.Context` opens it from another edge, and it's dragged closed toward that edge.",
      component: DrawerSide,
      file: "drawer/side.tsx",
    },
    {
      title: "Snap points",
      description:
        "A queue that peeks at `11rem` and expands to its content. `drawer.onSnapPointChange()` updates the description as `drawer.handle()` steps between the snap points.",
      component: DrawerMixins,
      file: "drawer/mixins.tsx",
    },
  ],
  composition: `<Drawer>
  <DrawerTrigger />
  <DrawerBackdrop />
  <DrawerContent>
    <DrawerHandle />
    <DrawerTitle />
    <DrawerDescription />
    <DrawerClose />
  </DrawerContent>
</Drawer>`,
  keyboard: [
    ["Enter Space", "Opens the drawer from its trigger."],
    ["Tab Shift+Tab", "Moves focus within the drawer."],
    ["Escape", "Closes the drawer and returns focus to the trigger."],
  ],
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "A `<dialog>` the stylesheet places against the bottom edge, from the `data-side` its `side` option writes. It closes on Escape, on a press outside and on its button.",
        component: NativeDrawerDemo,
        file: "drawer/native.tsx",
      },
    ],
    styles: "drawer/native.css",
    composition: `<Drawer>
  <DrawerTrigger />
  <DrawerContent>
    <DrawerTitle />
    <DrawerDescription />
    <DrawerClose />
  </DrawerContent>
</Drawer>`,
    notes: "It isn't dragged: there's no swipe to close, no snap points, and no Handle part, so this example has no handle where the drawer built on core has one.",
  },
})
