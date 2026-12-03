import { MenuDemo } from "../../demos/public/menu/basic.tsx"
import { MenuContext } from "../../demos/public/menu/context.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "menu/menu.css",
  examples: [
    { title: "Basic", component: MenuDemo, file: "menu/basic.tsx" },
    {
      title: "Context menu",
      description: "A MenuContextTrigger opens the menu at the pointer on a right-click or long press.",
      component: MenuContext,
      file: "menu/context.tsx",
    },
  ],
  composition: `<Menu>
  <MenuTrigger />
  <MenuContent>
    <MenuItem />
    <MenuSeparator />
    <MenuCheckboxItem>
      <MenuItemIndicator />
    </MenuCheckboxItem>
    <MenuRadioGroup>
      <MenuGroupLabel />
      <MenuRadioItem />
    </MenuRadioGroup>
    <MenuSub>
      <MenuSubTrigger />
      <MenuSubContent />
    </MenuSub>
  </MenuContent>
</Menu>`,
  keyboard: [
    ["Enter Space ArrowDown", "Opens the menu from its trigger and highlights the first item."],
    ["ArrowDown ArrowUp", "Highlights the next or previous item."],
    ["ArrowRight ArrowLeft", "Opens or closes a submenu."],
    ["Enter", "Chooses the highlighted item."],
    ["Escape", "Closes the menu."],
  ],
})
