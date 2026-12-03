import { clientEntry, type Handle } from "remix/component"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "ui-sdk-remix/menu"

export const MenuDemo = clientEntry(import.meta.url, function MenuDemo(handle: Handle) {
  let last = "Nothing yet"

  return () => (
    <div class="menu-demo">
      <Menu
        onAction={(value) => {
          last = String(value)
          handle.update()
        }}
      >
        <MenuTrigger class="menu-trigger">
          Options
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </MenuTrigger>
        <MenuContent class="menu-content" sideOffset={6}>
          <MenuItem class="menu-item" value="New tab" shortcut="Mod+T">
            New tab
          </MenuItem>
          <MenuItem class="menu-item" value="New window" shortcut="Mod+N">
            New window
          </MenuItem>
          <MenuItem class="menu-item" value="Print" disabled>
            Print…
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger class="menu-item menu-sub-trigger">
              Share
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m6 4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" />
              </svg>
            </MenuSubTrigger>
            <MenuSubContent class="menu-content" sideOffset={2}>
              <MenuItem class="menu-item" value="Email link">
                Email link
              </MenuItem>
              <MenuItem class="menu-item" value="Copy link">
                Copy link
              </MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator class="menu-separator" />
          <MenuCheckboxItem class="menu-item" value="bookmarks" defaultChecked closeOnSelect={false}>
            <MenuItemIndicator class="menu-indicator">✓</MenuItemIndicator>
            Show bookmarks
          </MenuCheckboxItem>
          <MenuSeparator class="menu-separator" />
          <MenuRadioGroup name="zoom" defaultValue="100%">
            <MenuGroupLabel class="menu-label">Zoom</MenuGroupLabel>
            {["75%", "100%", "125%"].map((zoom) => (
              <MenuRadioItem key={zoom} class="menu-item" value={zoom} closeOnSelect={false}>
                <MenuItemIndicator class="menu-indicator">•</MenuItemIndicator>
                {zoom}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
          <MenuSeparator class="menu-separator" />
          <MenuItem class="menu-item" value="Close window" destructive>
            Close window
          </MenuItem>
        </MenuContent>
      </Menu>
      <p class="menu-status">Last action: {last}</p>
    </div>
  )
})
