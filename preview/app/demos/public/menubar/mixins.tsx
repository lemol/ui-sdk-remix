import { clientEntry, type Handle } from "remix/component"
import { menu } from "ui-sdk-remix/menu"
import { menubar } from "ui-sdk-remix/menubar"

const menus = [
  { label: "Insert", items: ["Image", "Table", "Divider"] },
  { label: "Format", items: ["Heading", "Quote", "Code block"] },
  { label: "Tools", items: ["Word count", "Spelling"] },
]

/**
 * The menus, each joined to the menubar around through core's `menubar`
 * option: the bar's api, read from the nearest menubar.
 */
function Menus(handle: Handle<{ onAction: (value: string) => void }>) {
  let join: (() => ReturnType<typeof menubar.read>["api"]) | undefined
  return () => {
    const bar = menubar.read(handle)
    join ??= () => bar.api
    return menus.map((entry) => (
      <menu.Context key={entry.label} menubar={join} onAction={(value) => handle.props.onAction(String(value))}>
        <button mix={menu.trigger()}>{entry.label}</button>
        <div mix={menu.content({ sideOffset: 6 })}>
          {entry.items.map((item) => (
            <div key={item} mix={menu.item({ value: item })}>
              {item}
            </div>
          ))}
        </div>
      </menu.Context>
    ))
  }
}

export const MenubarMixins = clientEntry(import.meta.url, function MenubarMixins(handle: Handle) {
  let open = ""
  let last = "Nothing yet"

  return () => (
    <div style={{ display: "grid", justifyItems: "center", gap: "1rem" }}>
      <menubar.Context>
        <div
          aria-label="Document"
          mix={[
            menubar.root(),
            // Each menu's open change bubbles from its trigger, up to the bar.
            menu.onOpenChange((event) => {
              open = event.value ? ((event.target as HTMLElement).textContent ?? "") : ""
              handle.update()
            }),
          ]}
        >
          <Menus
            onAction={(value) => {
              last = value
              handle.update()
            }}
          />
        </div>
      </menubar.Context>
      <p style={{ margin: 0 }} aria-live="polite">
        {open ? `${open} is open.` : `Last action: ${last}`}
      </p>
    </div>
  )
})
