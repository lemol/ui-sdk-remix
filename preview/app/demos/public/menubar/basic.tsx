import { clientEntry } from "remix/component"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuItemIndicator,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "ui-sdk-remix/menu"
import { Menubar } from "ui-sdk-remix/menubar"

export const MenubarDemo = clientEntry(import.meta.url, function MenubarDemo() {
  return () => (
    <Menubar aria-label="Editor">
      <Menu>
        <MenuTrigger>File</MenuTrigger>
        <MenuContent sideOffset={6}>
          <MenuItem value="new" shortcut="Mod+N">
            New file
          </MenuItem>
          <MenuItem value="open" shortcut="Mod+O">
            Open…
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>Open recent</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem value="notes">
                notes.md
              </MenuItem>
              <MenuItem value="plan">
                plan.md
              </MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuItem value="save" shortcut="Mod+S">
            Save
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>Edit</MenuTrigger>
        <MenuContent sideOffset={6}>
          <MenuItem value="undo" shortcut="Mod+Z">
            Undo
          </MenuItem>
          <MenuItem value="redo" shortcut="Shift+Mod+Z">
            Redo
          </MenuItem>
          <MenuSeparator />
          <MenuItem value="cut">
            Cut
          </MenuItem>
          <MenuItem value="copy">
            Copy
          </MenuItem>
          <MenuItem value="paste">
            Paste
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>View</MenuTrigger>
        <MenuContent sideOffset={6}>
          <MenuCheckboxItem value="sidebar" defaultChecked>
            <MenuItemIndicator />
            Sidebar
          </MenuCheckboxItem>
          <MenuCheckboxItem value="minimap">
            <MenuItemIndicator />
            Minimap
          </MenuCheckboxItem>
        </MenuContent>
      </Menu>
    </Menubar>
  )
})
