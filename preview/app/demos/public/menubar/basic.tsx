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
    <Menubar class="menubar" aria-label="Editor">
      <Menu>
        <MenuTrigger class="menubar-trigger">File</MenuTrigger>
        <MenuContent class="menubar-content" sideOffset={6}>
          <MenuItem class="menubar-item" value="new" shortcut="Mod+N">
            New file
          </MenuItem>
          <MenuItem class="menubar-item" value="open" shortcut="Mod+O">
            Open…
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger class="menubar-item">Open recent ›</MenuSubTrigger>
            <MenuSubContent class="menubar-content">
              <MenuItem class="menubar-item" value="notes">
                notes.md
              </MenuItem>
              <MenuItem class="menubar-item" value="plan">
                plan.md
              </MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator class="menubar-separator" />
          <MenuItem class="menubar-item" value="save" shortcut="Mod+S">
            Save
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger class="menubar-trigger">Edit</MenuTrigger>
        <MenuContent class="menubar-content" sideOffset={6}>
          <MenuItem class="menubar-item" value="undo" shortcut="Mod+Z">
            Undo
          </MenuItem>
          <MenuItem class="menubar-item" value="redo" shortcut="Shift+Mod+Z">
            Redo
          </MenuItem>
          <MenuSeparator class="menubar-separator" />
          <MenuItem class="menubar-item" value="cut">
            Cut
          </MenuItem>
          <MenuItem class="menubar-item" value="copy">
            Copy
          </MenuItem>
          <MenuItem class="menubar-item" value="paste">
            Paste
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger class="menubar-trigger">View</MenuTrigger>
        <MenuContent class="menubar-content" sideOffset={6}>
          <MenuCheckboxItem class="menubar-item" value="sidebar" defaultChecked>
            <MenuItemIndicator class="menubar-indicator">✓</MenuItemIndicator>
            Sidebar
          </MenuCheckboxItem>
          <MenuCheckboxItem class="menubar-item" value="minimap">
            <MenuItemIndicator class="menubar-indicator">✓</MenuItemIndicator>
            Minimap
          </MenuCheckboxItem>
        </MenuContent>
      </Menu>
    </Menubar>
  )
})
