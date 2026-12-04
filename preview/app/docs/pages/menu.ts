import { MenuMixins } from "../../demos/public/menu/mixins.tsx"
import { MenuDemo } from "../../demos/public/menu/basic.tsx"
import { MenuContext } from "../../demos/public/menu/context.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: MenuDemo, file: "menu/basic.tsx" },
    {
      title: "Context menu",
      description: "A MenuContextTrigger opens the menu at the pointer on a right-click or long press.",
      component: MenuContext,
      file: "menu/context.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A row's actions menu written with mixins: `menu.item()`, `menu.group()` and `menu.groupLabel()`, a `menu.checkboxItem()` and a `menu.radioGroup()` of `menu.radioItem()`s with empty `menu.itemIndicator()`s, and `menu.shortcut()`, whose keys a reader formats from `menu.read(handle).state.apple`. `menu.onCheckedChange()` and `menu.onValueChange()` update the row; the root's `onAction` reports the rest.",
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
