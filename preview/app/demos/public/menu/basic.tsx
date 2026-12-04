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
    <div style={{ display: "grid", justifyItems: "center", gap: "1rem" }}>
      <Menu
        onAction={(value) => {
          last = String(value)
          handle.update()
        }}
      >
        <MenuTrigger>
          Options
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </MenuTrigger>
        <MenuContent sideOffset={6}>
          <MenuItem value="New tab" shortcut="Mod+T">
            New tab
          </MenuItem>
          <MenuItem value="New window" shortcut="Mod+N">
            New window
          </MenuItem>
          <MenuItem value="Print" disabled>
            Print…
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>
              Share
            </MenuSubTrigger>
            <MenuSubContent sideOffset={2}>
              <MenuItem value="Email link">
                Email link
              </MenuItem>
              <MenuItem value="Copy link">
                Copy link
              </MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuCheckboxItem value="bookmarks" defaultChecked closeOnSelect={false}>
            <MenuItemIndicator />
            Show bookmarks
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup name="zoom" defaultValue="100%">
            <MenuGroupLabel>Zoom</MenuGroupLabel>
            {["75%", "100%", "125%"].map((zoom) => (
              <MenuRadioItem key={zoom} value={zoom} closeOnSelect={false}>
                <MenuItemIndicator />
                {zoom}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuItem value="Close window" destructive>
            Close window
          </MenuItem>
        </MenuContent>
      </Menu>
      <p style={{ margin: 0 }}>Last action: {last}</p>
    </div>
  )
})
