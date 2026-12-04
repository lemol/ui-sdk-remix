import { MenubarMixins } from "../../demos/public/menubar/mixins.tsx"
import { MenubarDemo } from "../../demos/public/menubar/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: MenubarDemo, file: "menubar/basic.tsx" },
    {
      title: "The Remix way: mixins",
      description:
        "A `menubar.root()` around menus written as `menu.Context`, `menu.trigger()` and `menu.item()`. Each menu joins the bar through core's `menubar` option, given the api a reader gets from `menubar.read(handle)`, and `menu.onOpenChange()` on the bar hears every menu open and close.",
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
  notes: "Each menu in a menubar is a Menu from ui-sdk-remix/menu, with all its parts.",
})
