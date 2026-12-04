import { clientEntry, type Handle } from "remix/component"
import { formatShortcut, menu } from "ui-sdk-remix/menu"

/** A shortcut's keys as this platform writes them, from the nearest menu's `apple`, which the browser knows and the server doesn't. */
function Keys(handle: Handle<{ keys: string }>) {
  return () => formatShortcut(handle.props.keys, menu.read(handle).state.apple)
}

/** An item that runs its `shortcut`, and shows its keys. */
function ShortcutItem(handle: Handle<{ value: string; shortcut: string }>) {
  return () => {
    const { value, shortcut } = handle.props
    return (
      <div mix={menu.item({ value, shortcut })}>
        {value}
        <span mix={menu.shortcut()}>
          <Keys keys={shortcut} />
        </span>
      </div>
    )
  }
}

/** A submenu: a menu of its own, whose `parent` is the menu around it. */
function ShareMenu(handle: Handle) {
  let parent: ReturnType<typeof menu.read>["api"] | undefined
  return () => {
    parent ??= menu.read(handle).api
    return (
      <menu.Context parent={parent}>
        <div mix={menu.trigger()}>Share</div>
        <div mix={menu.content({ sideOffset: 2 })}>
          <div mix={menu.item({ value: "Email link" })}>Email link</div>
          <div mix={menu.item({ value: "Copy link" })}>Copy link</div>
        </div>
      </menu.Context>
    )
  }
}

export const MenuDemo = clientEntry(import.meta.url, function MenuDemo(handle: Handle) {
  let last = "Nothing yet"

  return () => (
    <div style={{ display: "grid", justifyItems: "center", gap: "1rem" }}>
      <menu.Context
        onAction={(value) => {
          last = String(value)
          handle.update()
        }}
      >
        <button mix={menu.trigger()}>
          Options
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </button>
        <div mix={menu.content({ sideOffset: 6 })}>
          <ShortcutItem value="New tab" shortcut="Mod+T" />
          <ShortcutItem value="New window" shortcut="Mod+N" />
          <div mix={menu.item({ value: "Print", disabled: true })}>Print…</div>
          <ShareMenu />
          <div mix={menu.separator()} />
          <div mix={menu.checkboxItem({ value: "bookmarks", defaultChecked: true, closeOnSelect: false })}>
            <span mix={menu.itemIndicator({ item: "checkbox-item", itemKey: "bookmarks" })} />
            Show bookmarks
          </div>
          <div mix={menu.separator()} />
          <menu.RadioGroupContext name="zoom" defaultValue="100%">
            <div mix={menu.radioGroup()}>
              <div mix={menu.groupLabel({ group: "zoom" })}>Zoom</div>
              {["75%", "100%", "125%"].map((zoom) => (
                <div key={zoom} mix={menu.radioItem({ value: zoom, closeOnSelect: false })}>
                  <span mix={menu.itemIndicator({ item: "radio-item", itemKey: zoom, group: "zoom" })} />
                  {zoom}
                </div>
              ))}
            </div>
          </menu.RadioGroupContext>
          <div mix={menu.separator()} />
          <div mix={menu.item({ value: "Close window", destructive: true })}>Close window</div>
        </div>
      </menu.Context>
      <p style={{ margin: 0 }}>Last action: {last}</p>
    </div>
  )
})
