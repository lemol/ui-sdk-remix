import { clientEntry, type Handle } from "remix/component"
import { Menu, MenuContent, MenuContextTrigger, MenuItem, MenuSeparator } from "ui-sdk-remix/menu"

export const MenuContext = clientEntry(import.meta.url, function MenuContext(handle: Handle) {
  let last = "Right-click the area, or long-press it"

  return () => (
    <Menu
      onAction={(value) => {
        last = `Chose ${String(value)}`
        handle.update()
      }}
    >
      <MenuContextTrigger class="menu-context-area">{last}</MenuContextTrigger>
      <MenuContent class="menu-content">
        <MenuItem class="menu-item" value="Back" shortcut="Mod+[">
          Back
        </MenuItem>
        <MenuItem class="menu-item" value="Reload" shortcut="Mod+R">
          Reload
        </MenuItem>
        <MenuSeparator class="menu-separator" />
        <MenuItem class="menu-item" value="Inspect">
          Inspect
        </MenuItem>
      </MenuContent>
    </Menu>
  )
})
