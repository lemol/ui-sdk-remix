import { DrawerMixins } from "../../demos/public/drawer/mixins.tsx"
import { DrawerDemo } from "../../demos/public/drawer/basic.tsx"
import { DrawerSide } from "../../demos/public/drawer/side.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: DrawerDemo, file: "drawer/basic.tsx" },
    {
      title: "From the side",
      description: "side opens it from another edge, and it's dragged closed toward that edge.",
      component: DrawerSide,
      file: "drawer/side.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A queue that peeks at `11rem` and expands to its content, with `drawer.viewport()` written around `drawer.content()`. `drawer.onSnapPointChange()` updates the description as `drawer.handle()` steps between the snap points.",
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
})
