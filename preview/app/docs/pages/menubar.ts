import { MenubarDemo } from "../../demos/public/menubar/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "menubar/menubar.css",
  examples: [{ title: "Basic", component: MenubarDemo, file: "menubar/basic.tsx" }],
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
