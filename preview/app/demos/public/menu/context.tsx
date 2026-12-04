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
      <MenuContextTrigger
        style={{
          display: "grid",
          placeItems: "center",
          width: "min(100%, 22rem)",
          height: "10rem",
          border: "1px dashed var(--ui-input)",
          textAlign: "center",
        }}
      >
        {last}
      </MenuContextTrigger>
      <MenuContent>
        <MenuItem value="Back" shortcut="Mod+[">
          Back
        </MenuItem>
        <MenuItem value="Reload" shortcut="Mod+R">
          Reload
        </MenuItem>
        <MenuSeparator />
        <MenuItem value="Inspect">
          Inspect
        </MenuItem>
      </MenuContent>
    </Menu>
  )
})
