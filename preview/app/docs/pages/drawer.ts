import { DrawerDemo } from "../../demos/public/drawer/basic.tsx"
import { DrawerSide } from "../../demos/public/drawer/side.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "drawer/drawer.css",
  examples: [
    { title: "Basic", component: DrawerDemo, file: "drawer/basic.tsx" },
    {
      title: "From the side",
      description: "side opens it from another edge, and it's dragged closed toward that edge.",
      component: DrawerSide,
      file: "drawer/side.tsx",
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
