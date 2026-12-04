import { MenuMixins } from "../../demos/public/menu/mixins.tsx"
import { MenuDemo } from "../../demos/public/menu/basic.tsx"
import { MenuContext } from "../../demos/public/menu/context.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: MenuDemo, file: "menu/basic.tsx" },
    {
      title: "Context menu",
      description: "`menu.contextTrigger()` on an area opens the menu at the pointer on a right-click or long press.",
      component: MenuContext,
      file: "menu/context.tsx",
    },
    {
      title: "Row actions",
      description:
        "A row's actions: `menu.group()` and `menu.groupLabel()`, a starred `menu.checkboxItem()` and a `menu.radioGroup()`, whose `menu.onCheckedChange()` and `menu.onValueChange()` events update the row as they bubble from its trigger.",
      component: MenuMixins,
      file: "menu/mixins.tsx",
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
