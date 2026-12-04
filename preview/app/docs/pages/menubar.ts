import { MenubarMixins } from "../../demos/public/menubar/mixins.tsx"
import { MenubarDemo } from "../../demos/public/menubar/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: MenubarDemo, file: "menubar/basic.tsx" },
    {
      title: "Which menu is open",
      description:
        "`menu.onOpenChange()` on `menubar.root()` hears every menu of the bar open and close, since each menu's events bubble from its trigger.",
      component: MenubarMixins,
      file: "menubar/mixins.tsx",
    },
  ],
  composition: `<Menubar>
  <Menu>
    <MenuTrigger />
    <MenuContent>
      <MenuItem />
    </MenuContent>
  </Menu>
</Menubar>`,
  keyboard: [
    ["ArrowRight ArrowLeft", "Moves between the menus, and keeps one open if it was."],
    ["Enter Space ArrowDown", "Opens the focused menu."],
    ["Escape", "Closes the open menu."],
  ],
  notes:
    "Each menu in a menubar is a `menu.Context` with all its parts. It joins the bar through core's `menubar` option, given the api a reader gets from `menubar.read(handle)`.",
})
