import type { OptionsOf } from "@ui-sdk/core"
import { navigationMenu as navigationMenuPrimitive } from "@ui-sdk/core/navigation-menu"
import type { Handle } from "remix/component"
import { jsx } from "remix/component/jsx-runtime"
import { around, createMixins, createParts, nearest, usePart, usePrimitive, withContainer, type PartProps, type PrimitiveHandle } from "./primitive.tsx"

/**
 * The navigation menu, the Remix way: `navigationMenu.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const navigationMenu = createMixins(navigationMenuPrimitive)

const parts = createParts(navigationMenu, {
  list: "ul",
  item: "li",
  trigger: "button",
  content: "div",
  link: "a",
  "link-icon": "span",
  viewport: "div",
  indicator: "div",
})

export type NavigationMenuProps = Omit<OptionsOf<typeof navigationMenuPrimitive>, "parent"> & PartProps<"nav">

/**
 * A site's navigation: links, and triggers that open panels of more links,
 * on hover or press. Inside another navigation menu's item it becomes a
 * submenu of that item, rendered as a `div` instead of a `nav`.
 * @stable
 */
export function NavigationMenu(handle: Handle<NavigationMenuProps>) {
  const parentMenu = nearest(handle, navigationMenuPrimitive)
  const parentItem = parentMenu ? (around(handle, navigationMenuPrimitive, "item")?.value as string | undefined) : undefined
  const parent = parentMenu && parentItem !== undefined ? { api: parentMenu.api, item: parentItem } : undefined
  const menu = usePrimitive(handle, navigationMenuPrimitive, () => {
    const p = handle.props
    return {
      value: p.value,
      defaultValue: p.defaultValue,
      onValueChange: p.onValueChange,
      onOpenChangeComplete: p.onOpenChangeComplete,
      delay: p.delay,
      closeDelay: p.closeDelay,
      openOnHover: p.openOnHover,
      closeOnSelect: p.closeOnSelect,
      orientation: p.orientation,
      controller: p.controller,
      debug: p.debug,
      parent: parent as never,
    }
  })
  const root = usePart(handle, menu, "root", parent ? "div" : "nav")
  return () => {
    const {
      value: _v,
      defaultValue: _dv,
      onValueChange: _ovc,
      onOpenChangeComplete: _oocc,
      delay: _d,
      closeDelay: _cd,
      openOnHover: _ooh,
      closeOnSelect: _cos,
      orientation: _o,
      controller: _c,
      debug: _debug,
      container,
      ...props
    } = handle.props as NavigationMenuProps & { container?: Element | null }
    return withContainer(container, root.render({}, props as never))
  }
}

/** The list of the menu's items. @stable */
export const NavigationMenuList = parts.List
/** An item of the list: a link, or a trigger and its content. @stable */
export const NavigationMenuItem = parts.Item
/** Opens its item's content. @stable */
export const NavigationMenuTrigger = parts.Trigger
/**
 * The panel its item's trigger opens. With a `NavigationMenuViewport`, it
 * renders into the viewport while it's open, as React's portal does; without
 * one, it goes into the browser's top layer, or into `container`.
 * @stable
 */
export function NavigationMenuContent(handle: Handle<Parameters<typeof parts.Content>[0]["props"]>) {
  let target: Element | DocumentFragment | null | undefined
  let watched: PrimitiveHandle<typeof navigationMenuPrimitive> | undefined
  // Where the content renders, read from the menu: its viewport while the
  // content is in it, in place while a viewport is coming, or `container`.
  const targetOf = (menu: PrimitiveHandle<typeof navigationMenuPrimitive> | undefined, item: string | undefined) => {
    const internal = (menu?.api as { internal?: Record<string, any> } | undefined)?.internal
    const viewport: HTMLElement | undefined = internal?.viewportElement()
    if (viewport && item !== undefined && internal?.inViewport(item)) {
      return viewport
    }
    return (menu?.instance.get() as { viewport?: boolean } | undefined)?.viewport ? null : handle.props.container
  }
  return () => {
    const menu = nearest(handle, navigationMenuPrimitive)
    const item = (handle.props as { value?: string }).value ?? (around(handle, navigationMenuPrimitive, "item")?.value as string | undefined)
    target = targetOf(menu, item)
    if (menu && menu !== watched) {
      watched = menu
      handle.queueTask(() => {
        if (handle.signal.aborted) {
          return
        }
        const unsubscribe = menu.instance.subscribe(() => {
          if (targetOf(menu, item) !== target) {
            queueMicrotask(() => !handle.signal.aborted && void handle.update())
          }
        })
        handle.signal.addEventListener("abort", unsubscribe, { once: true })
      })
    }
    return jsx(parts.Content, { ...handle.props, container: target as Element | null | undefined })
  }
}

/** A link; `current` marks the page it leads to. @stable */
export const NavigationMenuLink = parts.Link
/** An icon in a link, mirrored in right-to-left text if `mirror`. @stable */
export const NavigationMenuLinkIcon = parts.LinkIcon
/** A shared panel the open content renders into, sized to it. @stable */
export const NavigationMenuViewport = parts.Viewport
/** Marks the open item's trigger, or the hovered one with `followHover`. @stable */
export const NavigationMenuIndicator = parts.Indicator


export { createNavigationMenuController } from "@ui-sdk/core/navigation-menu"
export type * from "@ui-sdk/core/navigation-menu"
