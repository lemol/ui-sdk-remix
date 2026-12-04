import { clientEntry, type Handle, type RemixNode } from "remix/component"
import { formatShortcut, menu } from "ui-sdk-remix/menu"
import { menubar } from "ui-sdk-remix/menubar"

type MenuApi = ReturnType<typeof menu.read>["api"]
type MenubarApi = ReturnType<typeof menubar.read>["api"]

/** A shortcut's keys as this platform writes them, from the nearest menu's `apple`, which the browser knows and the server doesn't. */
function Keys(handle: Handle<{ keys: string }>) {
  return () => formatShortcut(handle.props.keys, menu.read(handle).state.apple)
}

/** An item that runs its `shortcut`, and shows its keys. */
function ShortcutItem(
  handle: Handle<{ value: string; shortcut: string; children: RemixNode }>,
) {
  return () => {
    const { value, shortcut, children } = handle.props
    return (
      <div mix={menu.item({ value, shortcut })}>
        {children}
        <span mix={menu.shortcut()}>
          <Keys keys={shortcut} />
        </span>
      </div>
    )
  }
}

/** A menu of the bar: joins the nearest menubar through core's `menubar` option. */
function BarMenu(handle: Handle<{ label: string; children: RemixNode }>) {
  let bar: MenubarApi | undefined
  const join = () => bar
  return () => {
    bar = menubar.read(handle).api
    return (
      <menu.Context menubar={join}>
        <button mix={menu.trigger()}>{handle.props.label}</button>
        <div mix={menu.content({ sideOffset: 6 })}>{handle.props.children}</div>
      </menu.Context>
    )
  }
}

/** A submenu: a menu of its own, whose `parent` is the menu around it. */
function SubMenu(handle: Handle<{ label: string; children: RemixNode }>) {
  let parent: MenuApi | undefined
  return () => {
    parent ??= menu.read(handle).api
    return (
      <menu.Context parent={parent}>
        <div mix={menu.trigger()}>{handle.props.label}</div>
        <div mix={menu.content()}>{handle.props.children}</div>
      </menu.Context>
    )
  }
}

export const MenubarDemo = clientEntry(import.meta.url, function MenubarDemo() {
  return () => (
    <menubar.Context>
      <div mix={menubar.root()} aria-label="Editor">
        <BarMenu label="File">
          <ShortcutItem value="new" shortcut="Mod+N">
            New file
          </ShortcutItem>
          <ShortcutItem value="open" shortcut="Mod+O">
            Open…
          </ShortcutItem>
          <SubMenu label="Open recent">
            <div mix={menu.item({ value: "notes" })}>notes.md</div>
            <div mix={menu.item({ value: "plan" })}>plan.md</div>
          </SubMenu>
          <div mix={menu.separator()} />
          <ShortcutItem value="save" shortcut="Mod+S">
            Save
          </ShortcutItem>
        </BarMenu>
        <BarMenu label="Edit">
          <ShortcutItem value="undo" shortcut="Mod+Z">
            Undo
          </ShortcutItem>
          <ShortcutItem value="redo" shortcut="Shift+Mod+Z">
            Redo
          </ShortcutItem>
          <div mix={menu.separator()} />
          <div mix={menu.item({ value: "cut" })}>Cut</div>
          <div mix={menu.item({ value: "copy" })}>Copy</div>
          <div mix={menu.item({ value: "paste" })}>Paste</div>
        </BarMenu>
        <BarMenu label="View">
          <div mix={menu.checkboxItem({ value: "sidebar", defaultChecked: true })}>
            <span mix={menu.itemIndicator({ item: "checkbox-item", itemKey: "sidebar" })} />
            Sidebar
          </div>
          <div mix={menu.checkboxItem({ value: "minimap" })}>
            <span mix={menu.itemIndicator({ item: "checkbox-item", itemKey: "minimap" })} />
            Minimap
          </div>
        </BarMenu>
      </div>
    </menubar.Context>
  )
})
