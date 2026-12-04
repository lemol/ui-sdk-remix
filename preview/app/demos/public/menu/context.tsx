import { clientEntry, type Handle } from "remix/component"
import { formatShortcut, menu } from "ui-sdk-remix/menu"

/** A shortcut's keys as this platform writes them, from the nearest menu's `apple`, which the browser knows and the server doesn't. */
function Keys(handle: Handle<{ keys: string }>) {
  return () => formatShortcut(handle.props.keys, menu.read(handle).state.apple)
}

export const MenuContext = clientEntry(import.meta.url, function MenuContext(handle: Handle) {
  let last = "Right-click the area, or long-press it"

  return () => (
    <menu.Context
      onAction={(value) => {
        last = `Chose ${String(value)}`
        handle.update()
      }}
    >
      <div
        mix={menu.contextTrigger()}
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
      </div>
      <div mix={menu.content()}>
        <div mix={menu.item({ value: "Back", shortcut: "Mod+[" })}>
          Back
          <span mix={menu.shortcut()}>
            <Keys keys="Mod+[" />
          </span>
        </div>
        <div mix={menu.item({ value: "Reload", shortcut: "Mod+R" })}>
          Reload
          <span mix={menu.shortcut()}>
            <Keys keys="Mod+R" />
          </span>
        </div>
        <div mix={menu.separator()} />
        <div mix={menu.item({ value: "Inspect" })}>Inspect</div>
      </div>
    </menu.Context>
  )
})
