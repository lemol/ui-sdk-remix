import {
  triggerMenu as triggerMenuPrimitive,
  type TriggerMenuContentProps,
  type TriggerMenuContentState,
  type TriggerMenuData,
  type TriggerMenuEmptyState,
  type TriggerMenuHintState,
  type TriggerMenuOptions,
  type TriggerMenuPrimitive,
  type TriggerMenuStatusState,
} from "@ui-sdk/core/trigger-menu"
import type { Handle, RemixNode } from "remix/component"
import { EditorContext } from "./internal/inputs-editor.ts"
import { hasChild, listItems, Placed, usePlaceContent, usePlacedContent, type ListParts } from "./internal/lists.tsx"
import {
  createMixins, createParts,
  HandleScope,
  nearest,
  PartView,
  provideController,
  usePart,
  usePrimitive,
  type PartProps,
  withContainer,
} from "./primitive.tsx"

/**
 * The trigger menu, the Remix way: `triggerMenu.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const triggerMenu = createMixins(triggerMenuPrimitive as TriggerMenuTyped)

type CoreGeneric = NonNullable<TriggerMenuPrimitive["generic"]>

/**
 * Core's generic description of the trigger menu, with the content's
 * state: the items it shows are data of `T`, like its options' items.
 */
interface TriggerMenuGeneric extends CoreGeneric {
  state: TriggerMenuStates<this["T"]>
}

type TriggerMenuStates<T> = {
  content: Omit<TriggerMenuContentState, "items"> & { items: TriggerMenuData<T> }
}

type TriggerMenuTyped = TriggerMenuPrimitive & { generic?: TriggerMenuGeneric }

const parts = createParts(triggerMenu, {
  input: "textarea",
  item: "div",
  "item-icon": "span",
  group: "div",
  "group-label": "div",
  separator: "div",
})

export type TriggerMenuProps<T = string> = TriggerMenuOptions<T> & { children?: RemixNode }

/**
 * A menu that opens as a trigger is typed into an editor, like `@` for
 * mentions or `/` for commands, filters its items by what follows, and
 * inserts the chosen one. Its editor is a `TriggerMenuInput`, `editor`, or
 * the Token Input it's inside. Without a `TriggerMenuContent` it renders
 * its own.
 * @stable
 */
export function TriggerMenu(handle: Handle<TriggerMenuProps<any>>) {
  const menu = usePrimitive(handle, triggerMenuPrimitive, () => {
    const { children: _children, editor, ...options } = handle.props
    return { ...options, editor: editor ?? EditorContext.get(handle) } as never
  })
  const placement = usePlacedContent(handle)
  return () => {
    const { children, controller, container } = handle.props
    provideController(handle, controller as object | undefined, menu)
    const own = placement.placed() || hasChild(children, TriggerMenuContent)
    return withContainer(
      container as Element | null | undefined,
      <HandleScope handle={menu}>
        <Placed.Provider value={placement.register}>{children}</Placed.Provider>
        <Placed.Provider value={null}>{!own && <TriggerMenuContent />}</Placed.Provider>
      </HandleScope>,
    )
  }
}

/** A `textarea` the menu watches for its triggers. @stable */
export const TriggerMenuInput = parts.Input

/**
 * The menu's popup, positioned at the caret. Without children it renders a
 * list of the matched items. It renders where it's written, and goes into
 * the browser's top layer as it opens.
 * @stable
 */
export function TriggerMenuContent(
  handle: Handle<TriggerMenuContentProps & PartProps<"div", TriggerMenuContentState>>,
) {
  const content = usePart(handle, triggerMenuPrimitive, "content", "div")
  const place = usePlaceContent(handle)
  return () => {
    place()
    const {
      side,
      align,
      sideOffset,
      alignOffset,
      collisionPadding,
      arrowPadding,
      anchor,
      keepMounted,
      container,
      children = <TriggerMenuList />,
      ...props
    } = handle.props as Record<string, any>
    return content.render(
      { side, align, sideOffset, alignOffset, collisionPadding, arrowPadding, anchor, keepMounted, container } as never,
      { ...props, children } as never,
    )
  }
}

const itemsOf = (state: TriggerMenuContentState) => <TriggerMenuItems items={state.items} />

/** The `listbox` of items. Without children it renders the matched items. @stable */
export function TriggerMenuList(handle: Handle<PartProps<"div", TriggerMenuContentState>>) {
  const list = usePart(handle, triggerMenuPrimitive, "list", "div")
  return () => {
    const { children = itemsOf, ...props } = handle.props
    return list.render({}, { ...props, children } as never)
  }
}

/** An item: pressing it, or Enter while it's highlighted, inserts it. @stable */
export const TriggerMenuItem = parts.Item
/** An icon in an item, mirrored in right-to-left text with `mirror`. @stable */
export const TriggerMenuItemIcon = parts.ItemIcon
/** A group of items. @stable */
export const TriggerMenuGroup = parts.Group
/** A group's label. @stable */
export const TriggerMenuGroupLabel = parts.GroupLabel
/** A line between items. @stable */
export const TriggerMenuSeparator = parts.Separator

/** Shown while nothing matches. Its children may be a function of the state, called always. @stable */
export function TriggerMenuEmpty(
  handle: Handle<Omit<PartProps<"div", TriggerMenuEmptyState>, "children"> & {
    children?: RemixNode | ((state: TriggerMenuEmptyState) => RemixNode)
  }>,
) {
  const empty = usePart(handle, triggerMenuPrimitive, "empty", "div")
  return () => {
    const { children, ...props } = handle.props
    const content = (state: TriggerMenuEmptyState) =>
      typeof children === "function" ? children(state) : state.empty ? children : null
    return empty.render({}, { ...props, children: content } as never)
  }
}

/** Announces loading and results. Without children it says what core announces. @stable */
export function TriggerMenuStatus(handle: Handle<PartProps<"div", TriggerMenuStatusState>>) {
  const view = new PartView(handle, "status")
  return () => {
    const owner = nearest(handle, triggerMenuPrimitive)
    if (!owner) {
      throw new Error("<TriggerMenuStatus> must be used inside <TriggerMenu>.")
    }
    return view.render(owner, { text: handle.props.children === undefined }, handle.props, "div")
  }
}

/** A hint at the menu's keys, like "↑↓ to navigate". Without children it gives core's. @stable */
export function TriggerMenuHint(handle: Handle<PartProps<"span", TriggerMenuHintState>>) {
  const view = new PartView(handle, "hint")
  return () => {
    const owner = nearest(handle, triggerMenuPrimitive)
    if (!owner) {
      throw new Error("<TriggerMenuHint> must be used inside <TriggerMenu>.")
    }
    return view.render(owner, { text: handle.props.children === undefined }, handle.props, "span")
  }
}

const listParts = {
  Item: TriggerMenuItem,
  Group: TriggerMenuGroup,
  GroupLabel: TriggerMenuGroupLabel,
  Separator: TriggerMenuSeparator,
} as unknown as ListParts

/** Renders items data with the menu's parts. @stable */
export function TriggerMenuItems(handle: Handle<{ items: TriggerMenuData<any> }>) {
  return () => {
    const menu = nearest(handle, triggerMenuPrimitive)
    if (!menu) {
      throw new Error("<TriggerMenuItems> must be used inside <TriggerMenu>.")
    }
    return listItems(handle.props.items as readonly unknown[], listParts, (value) => menu.api.internal.keyOf(value))
  }
}

export { createTriggerMenuController, textFieldAdapter } from "@ui-sdk/core/trigger-menu"
export type * from "@ui-sdk/core/trigger-menu"

export { dataItems, type DataItem } from "./internal/data-items.ts"
