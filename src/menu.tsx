import { formatShortcut, type OptionsOf } from "@ui-sdk/core"
import {
  menu as menuPrimitive,
  type MenuCheckboxItemProps as CheckboxSlot,
  type MenuCheckboxItemState,
  type MenuContextTriggerState,
  type MenuData,
  type MenuItemIconState,
  type MenuItemIndicatorState,
  type MenuItemProps as ItemSlot,
  type MenuItemState,
  type MenuRadioGroupState,
  type MenuRadioItemState,
} from "@ui-sdk/core/menu"
import { menuCheckable, menuContextTrigger, menuItemIcons } from "@ui-sdk/core/renderer"
import type { Handle, RemixNode } from "remix/component"
import { MenubarContext } from "./internal/menus-context.ts"
import { sheetViewport } from "./internal/menus-popup.tsx"
import { hasChild, Placed, usePlaceContent, usePlacedContent } from "./internal/lists.tsx"
import {
  around,
  controllerTarget,
  createContext,
  createMixins, createParts,
  HandleScope,
  nearest,
  PartView,
  provideController,
  renderElement,
  sharesProps,
  usePart,
  usePrimitive,
  type PartProps,
  type PrimitiveHandle,
  withContainer,
} from "./primitive.tsx"

type MenuHandle = PrimitiveHandle<typeof menuPrimitive>
type Extension = Parameters<MenuHandle["instance"]["use"]>[0]

/**
 * The menu, the Remix way: `menu.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. Its checkbox and
 * radio items, item icons and context trigger come from core's extensions,
 * installed when their mixins are used. The components below are made from
 * it. @stable
 */
export const menu = createMixins(menuPrimitive, [menuCheckable, menuItemIcons, menuContextTrigger])

const parts = createParts(menu, {
  trigger: "button",
  content: "div",
  shortcut: "span",
  separator: "div",
})
sharesProps(menuPrimitive, "radio-group")

const GroupContext = createContext<string | null>("UiSdkMenuGroup")
const ItemContext = createContext<{ item: string; itemKey: string | undefined; group?: string } | null>(
  "UiSdkMenuItem",
)

function owned(handle: Handle<any, any>, extension?: unknown): MenuHandle {
  const owner = nearest(handle, menuPrimitive)
  if (!owner) {
    throw new Error("The menu parts must be used inside their root.")
  }
  if (extension) {
    owner.instance.use(extension as Extension)
  }
  return owner
}

const madeId = (handle: Handle<any, any>) => `ui-sdk-${handle.id}`

export type MenuProps = Omit<OptionsOf<typeof menuPrimitive>, "parent" | "menubar"> & {
  children?: RemixNode
}

/**
 * A menu of actions that opens from a trigger. The root renders no element.
 * Given `items`, it renders them as its content unless you place a
 * `MenuContent`. Inside a `Menubar`, it joins the menubar.
 * @stable
 */
export function Menu(handle: Handle<MenuProps>) {
  const menubar = MenubarContext.get(handle)
  const menubarApi = menubar ? () => menubar.api : undefined
  const owner = usePrimitive(handle, menuPrimitive, () => {
    const { children: _children, ...options } = handle.props
    return { ...options, menubar: menubarApi } as never
  })
  const placement = usePlacedContent(handle)
  return () => {
    owner.sync()
    provideController(handle, handle.props.controller as object | undefined, owner)
    const { children, items, container } = handle.props
    const found = !!items && hasChild(children, MenuContent)
    const own = placement.placed() || found
    const body = <Placed.Provider value={items ? placement.register : null}>{children}</Placed.Provider>
    return withContainer(container as Element | null | undefined,
      <HandleScope handle={owner}>
        {menubar ? <MenubarContext.Provider value={null}>{body}</MenubarContext.Provider> : body}
        {items && !own && (
          <Placed.Provider value={null}>
            <MenuContent>
              <MenuItems items={items} />
            </MenuContent>
          </Placed.Provider>
        )}
      </HandleScope>
    )
  }
}

/** The button that opens the menu. Given the root's `controller`, it works outside the root too. @stable */
export const MenuTrigger = parts.Trigger

/**
 * An area that opens the menu at the pointer on a right-click or long
 * press, or from the keyboard's context-menu key.
 * @stable
 */
export function MenuContextTrigger(
  handle: Handle<
    PartProps<"div", MenuContextTriggerState> & { disabled?: boolean; payload?: unknown; controller?: object }
  >,
) {
  const view = new PartView(handle, "context-trigger")
  return () => {
    const { controller, disabled, payload, ...props } = handle.props
    const owner = controller ? controllerTarget(handle, controller) : nearest(handle, menuPrimitive)
    if (!owner) {
      if (controller) {
        return renderElement("div", props, props.render, { open: false, disabled: !!disabled })
      }
      throw new Error("The menu parts must be used inside their root.")
    }
    owner.instance.use(menuContextTrigger as Extension)
    return view.render(owner, { id: madeId(handle), disabled, payload }, props, "div")
  }
}

/**
 * Reads whether the platform is Apple's, as the menu's state says, and
 * renders the item again when that changes: the server can't tell, so it
 * changes once the browser binds the menu. Like React's `useApple`, it
 * watches only this field, not every change of the menu's state.
 */
function appleWatcher(handle: Handle<any, any>) {
  let watched: PrimitiveHandle<any> | undefined
  let seen = false
  let unsubscribe: (() => void) | undefined
  handle.signal.addEventListener("abort", () => unsubscribe?.(), { once: true })
  return (owner: PrimitiveHandle<any>): boolean => {
    seen = !!(owner.instance.get() as { apple?: boolean }).apple
    if (owner !== watched) {
      watched = owner
      handle.queueTask((signal) => {
        unsubscribe?.()
        unsubscribe = undefined
        if (signal.aborted || watched !== owner) return
        const check = () => {
          if (!!(owner.instance.get() as { apple?: boolean }).apple !== seen) void handle.update()
        }
        unsubscribe = owner.instance.subscribe(check)
        check()
      })
    }
    return seen
  }
}

/**
 * The menu itself. A top-level menu's content goes into the browser's top
 * layer as it opens; a submenu's opens beside its trigger.
 * @stable
 */
export function MenuContent(handle: Handle<Parameters<typeof parts.Content>[0]["props"]>) {
  const place = usePlaceContent(handle)
  return () => {
    place()
    const owner = nearest(handle, menuPrimitive)
    const render = handle.props.render
    const nested = !!owner?.state.nested
    return <parts.Content {...handle.props} render={nested ? render : sheetViewport(owner, render)} />
  }
}

/**
 * An action. `onSelect` runs when it's chosen, then the root's `onAction`.
 * A `shortcut` shows its keys, formatted for the platform, and runs it.
 * @stable
 */
export function MenuItem(handle: Handle<Omit<ItemSlot, "id"> & PartProps<"div", MenuItemState>>) {
  const item = usePart(handle, menuPrimitive, "item", "div")
  const watchApple = appleWatcher(handle)
  return () => {
    const owner = owned(handle)
    const { value, label, disabled, shortcut, closeOnSelect, destructive, onSelect, children, ...props } = handle.props
    const apple = shortcut ? watchApple(owner) : false
    const content = (state: MenuItemState) => (
      <>
        {typeof children === "function" ? children(state) : children}
        {shortcut && <MenuShortcut>{formatShortcut(shortcut, apple)}</MenuShortcut>}
      </>
    )
    return item.render(
      { id: madeId(handle), value, label, disabled, shortcut, closeOnSelect, destructive, onSelect },
      { ...props, children: content },
    )
  }
}

/** An item's keyboard shortcut, as text. @stable */
export const MenuShortcut = parts.Shortcut

/** An item that toggles on and off, like "Show ruler". @stable */
export function MenuCheckboxItem(handle: Handle<CheckboxSlot & PartProps<"div", MenuCheckboxItemState>>) {
  const item = usePart(handle, menuPrimitive, "checkbox-item" as never, "div")
  return () => {
    owned(handle, menuCheckable)
    const { value, label, disabled, checked, defaultChecked, onCheckedChange, closeOnSelect, ...props } = handle.props
    return (
      <ItemContext.Provider value={{ item: "checkbox-item", itemKey: value }}>
        {item.render(
          { value, label, disabled, checked, defaultChecked, onCheckedChange, closeOnSelect } as never,
          props as never,
        )}
      </ItemContext.Provider>
    )
  }
}

/** Radio items of which one is chosen; `name` names the group. @stable */
export function MenuRadioGroup(
  handle: Handle<
    {
      name?: string
      value?: string
      defaultValue?: string
      onValueChange?: (value: string, details: any) => void
    } & PartProps<"div", MenuRadioGroupState>
  >,
) {
  const group = usePart(handle, menuPrimitive, "radio-group" as never, "div")
  return () => {
    owned(handle, menuCheckable)
    const { name, value, defaultValue, onValueChange, ...props } = handle.props
    const id = name ?? madeId(handle)
    return group.render(
      { id, name: id, unnamed: name === undefined, value, defaultValue, onValueChange } as never,
      props as never,
    )
  }
}

/** An item of a radio group. @stable */
export function MenuRadioItem(
  handle: Handle<
    { value: string; label?: string; disabled?: boolean; closeOnSelect?: boolean } & PartProps<
      "div",
      MenuRadioItemState
    >
  >,
) {
  const item = usePart(handle, menuPrimitive, "radio-item" as never, "div")
  return () => {
    owned(handle, menuCheckable)
    const group = around(handle, menuPrimitive, "radio-group")?.name as string | undefined
    if (!group) {
      throw new Error("<MenuRadioItem> must be used inside <MenuRadioGroup>.")
    }
    const { value, label, disabled, closeOnSelect, ...props } = handle.props
    return (
      <ItemContext.Provider value={{ item: "radio-item", itemKey: value, group }}>
        {item.render({ group, value, label, disabled, closeOnSelect } as never, props as never)}
      </ItemContext.Provider>
    )
  }
}

/** Shows while its checkbox or radio item is checked. @stable */
export function MenuItemIndicator(handle: Handle<{ keepMounted?: boolean } & PartProps<"span", MenuItemIndicatorState>>) {
  const indicator = usePart(handle, menuPrimitive, "item-indicator" as never, "span")
  return () => {
    owned(handle, menuCheckable)
    const item = ItemContext.get(handle)
    if (!item) {
      throw new Error("<MenuItemIndicator> must be used inside a checkbox or radio item.")
    }
    const { keepMounted, ...props } = handle.props
    return indicator.render({ id: madeId(handle), ...item, keepMounted } as never, props as never)
  }
}

/** An item's icon, mirrored in right-to-left text if `mirror`. @stable */
export function MenuItemIcon(handle: Handle<{ mirror?: boolean } & PartProps<"span", MenuItemIconState>>) {
  const icon = usePart(handle, menuPrimitive, "item-icon" as never, "span")
  return () => {
    owned(handle, menuItemIcons)
    const { mirror, ...props } = handle.props
    return icon.render({ id: madeId(handle), mirror } as never, props as never)
  }
}

/** Items that belong together, named by a `MenuGroupLabel`. @stable */
export function MenuGroup(handle: Handle<PartProps<"div">>) {
  const group = usePart(handle, menuPrimitive, "group", "div")
  return () => {
    const id = madeId(handle)
    return <GroupContext.Provider value={id}>{group.render({ id }, handle.props)}</GroupContext.Provider>
  }
}

/** Names a group or radio group. @stable */
export function MenuGroupLabel(handle: Handle<PartProps<"div">>) {
  const label = usePart(handle, menuPrimitive, "group-label", "div")
  return () => {
    const group = (around(handle, menuPrimitive, "radio-group")?.name as string | undefined) ?? GroupContext.get(handle)
    if (!group) {
      throw new Error("<MenuGroupLabel> must be used inside <MenuGroup> or <MenuRadioGroup>.")
    }
    return label.render({ id: group, group } as never, handle.props)
  }
}

/** A line between items. @stable */
export const MenuSeparator = parts.Separator

/** A submenu: a menu that opens from an item of the menu around it. @stable */
export function MenuSub(handle: Handle<Omit<MenuProps, "items" | "controller">>) {
  const parent = nearest(handle, menuPrimitive)
  if (!parent) {
    throw new Error("<MenuSub> must be used inside <Menu>.")
  }
  const sub = usePrimitive(handle, menuPrimitive, () => {
    const { children: _children, ...options } = handle.props
    return { ...options, parent: parent.api } as never
  })
  return () => <HandleScope handle={sub}>{handle.props.children}</HandleScope>
}

/** The item that opens a submenu. @stable */
export function MenuSubTrigger(handle: Handle<{ disabled?: boolean } & PartProps<"div">>) {
  const trigger = usePart(handle, menuPrimitive, "trigger", "div")
  return () => {
    const { disabled, ...props } = handle.props
    return trigger.render({ disabled } as never, props)
  }
}

/** A submenu's content. @stable */
export const MenuSubContent = MenuContent

/** Renders menu data, like the root's `items`, as menu parts. @stable */
export function MenuItems(handle: Handle<{ items: MenuData }>) {
  return () => renderItems(handle.props.items)
}

function renderItems(items: MenuData): RemixNode {
  return (items as readonly unknown[]).map((entry, index) => {
    const item = (typeof entry === "string" ? { value: entry, label: entry } : entry) as Record<string, any>
    switch (item.type) {
      case undefined:
      case "item":
        return (
          <MenuItem
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            shortcut={item.shortcut}
            closeOnSelect={item.closeOnSelect}
            destructive={item.destructive}
          >
            {item.label}
          </MenuItem>
        )
      case "separator":
        return <MenuSeparator key={`separator-${index}`} />
      case "group":
        return (
          <MenuGroup key={`group-${index}`}>
            {item.label && <MenuGroupLabel>{item.label}</MenuGroupLabel>}
            {renderItems(item.items)}
          </MenuGroup>
        )
      case "checkbox":
        return (
          <MenuCheckboxItem
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            checked={item.checked}
            defaultChecked={item.defaultChecked}
            closeOnSelect={item.closeOnSelect}
          >
            {item.label}
          </MenuCheckboxItem>
        )
      case "radio-group":
        return (
          <MenuRadioGroup key={item.name} name={item.name} value={item.value} defaultValue={item.defaultValue}>
            {item.label && <MenuGroupLabel>{item.label}</MenuGroupLabel>}
            {(item.items as Record<string, any>[]).map((radio) => (
              <MenuRadioItem key={radio.value} value={radio.value} disabled={radio.disabled}>
                {radio.label}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        )
      case "submenu":
        return (
          <MenuSub key={`submenu-${index}`}>
            <MenuSubTrigger disabled={item.disabled}>{item.label}</MenuSubTrigger>
            <MenuSubContent>{renderItems(item.items)}</MenuSubContent>
          </MenuSub>
        )
      default:
        return null
    }
  })
}

export { createMenuController } from "@ui-sdk/core/menu"
/** A shortcut's keys as this platform writes them, like ⌘T on a Mac: for an item's `menu.shortcut()`. @stable */
export { formatShortcut } from "@ui-sdk/core"
export type * from "@ui-sdk/core/menu"
