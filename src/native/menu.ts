import {
  type ChangeDetails,
  type PrimitiveOptions,
  createChange,
  createController,
  definePrimitive,
} from "@ui-sdk/core"
import { focusPressed, invokes, openState, reflect } from "../internal/native.ts"
import { clickOn, lastInput, pressing, trackLastInput } from "../internal/native-input.ts"
import {
  type Placement,
  anchorStyle,
  followPopover,
  placementProps,
  placementStyle,
  setShown,
} from "../internal/native-popover.ts"
import { createMixins, createParts } from "../primitive.tsx"

/**
 * Why a native menu opened or closed: its trigger or an item was pressed,
 * Escape, a press outside or focus leaving dismissed it, or a controller, an
 * `api` call or a script changed it.
 * @stable
 */
export type MenuOpenChangeReason =
  | "trigger-press"
  | "item-press"
  | "outside-press"
  | "escape-key"
  | "focus-out"
  | "imperative"

/** The reason and the event to report with a change. @stable */
export type MenuChangeOptions = { reason?: MenuOpenChangeReason; event?: Event | undefined }

/** Opens, closes and inspects a native menu from outside it. Pass it as the `controller` option. @stable */
export type MenuController = {
  isOpen: () => boolean
  setOpen: (open: boolean, options?: MenuChangeOptions) => boolean
  open: (options?: MenuChangeOptions) => boolean
  close: (options?: MenuChangeOptions) => boolean
  toggle: (options?: MenuChangeOptions) => boolean
  focus: () => void
}

/** Creates a controller for a native menu. @stable */
export function createMenuController(): MenuController {
  return createController<MenuController>()
}

/** The options a native menu takes, as props on its `Context` or its root component. @stable */
export type MenuOptions = PrimitiveOptions & {
  /** Whether the menu is open. Pass it to control the menu. */
  open?: boolean
  /** Whether the menu starts open, when uncontrolled. It opens once its content is hydrated. */
  defaultOpen?: boolean
  /** Runs when the menu opens or closes. `details.reason` says why, and `details.cancel()` stops it. */
  onOpenChange?: (open: boolean, details: ChangeDetails<MenuOpenChangeReason>) => void
  /** Runs once the menu has finished opening or closing, after its transitions. */
  onOpenChangeComplete?: (open: boolean) => void
  /** A controller from `createMenuController()`. */
  controller?: MenuController
}

type ItemProps = {
  id?: string
  /** Stops the item from being chosen. The arrow keys skip it. */
  disabled?: boolean
  /** Whether choosing the item closes the menu. @defaultValue true */
  closeOnSelect?: boolean
  /** Runs when the item is chosen, with the click. A link still navigates, and a form's button still submits. */
  onSelect?: (event: Event) => void
}

/** Whether the browser moves focus through a `focusgroup` with the arrow keys by itself. */
const supportsFocusgroup = (): boolean => typeof HTMLElement !== "undefined" && "focusGroup" in HTMLElement.prototype

const enabled = (item: HTMLElement) => !item.matches(':disabled, [aria-disabled="true"]')

const menuPrimitive = definePrimitive({
  name: "menu",
  options: {
    open: "boolean",
    defaultOpen: "boolean",
    onOpenChange: "callback",
    onOpenChangeComplete: "callback",
    controller: "value",
  },
  state: (options: MenuOptions) => ({ open: options.open ?? options.defaultOpen ?? false }),
  sync: (options) => (options.open === undefined ? {} : { open: options.open }),
  api(context) {
    const { id, store, options, element } = context
    const change = createChange(context)
    trackLastInput()
    // While the platform shows or hides it, the element is its own: `apply` waits.
    let platform = false
    // The item focus goes to once it has opened: only a keyboard open enters the menu.
    let enter: "first" | undefined

    const setOpen = (open: boolean, { reason = "imperative", event }: MenuChangeOptions = {}): boolean =>
      store.get().open !== open && change("open", open, { reason, event })

    const items = () =>
      [...(element("content")?.querySelectorAll<HTMLElement>('[data-slot="menu-item"]') ?? [])].filter(enabled)

    return {
      id,
      isOpen: () => store.get().open,
      setOpen,
      open: (cause?: MenuChangeOptions) => setOpen(true, cause),
      close: (cause?: MenuChangeOptions) => setOpen(false, cause),
      toggle: (cause?: MenuChangeOptions) => setOpen(!store.get().open, cause),
      focus: () => element("trigger")?.focus(),
      internal: {
        content: () => element("content"),
        trigger: () => element("trigger"),
        items,
        /** The trigger's press, with its click: Enter and Space click with no pointer behind them. */
        press(event?: Event) {
          if (store.get().open) {
            setOpen(false, { reason: "trigger-press", event })
            return
          }
          enter = event && (event as MouseEvent).detail === 0 ? "first" : undefined
          setOpen(true, { reason: "trigger-press", event })
        },
        /** ArrowDown on the trigger: into the menu, which it opens first if it has to. */
        enter(trigger: HTMLElement) {
          if (store.get().open) {
            items()[0]?.focus({ preventScroll: true })
          } else {
            // One way in: the trigger's own click, which the platform turns into its command.
            trigger.click()
          }
        },
        /** The menu has opened: focus enters it, after a keyboard open. */
        entered() {
          if (enter) {
            enter = undefined
            items()[0]?.focus({ preventScroll: true })
          }
        },
        platform(open: boolean, source: Element | null | undefined): boolean {
          platform = true
          try {
            const click = clickOn(source)
            if (open) {
              return setOpen(true, click ? { reason: "trigger-press", event: click } : {})
            }
            // A press on the trigger is the trigger's to answer, with its click.
            if (!click && pressing(element("trigger"))) {
              return false
            }
            const input = lastInput()
            return setOpen(
              false,
              click
                ? { reason: "trigger-press", event: click }
                : input?.type === "pointerdown"
                  ? { reason: "outside-press", event: input }
                  : (input as KeyboardEvent | undefined)?.key === "Escape"
                    ? { reason: "escape-key", event: input }
                    : {},
            )
          } finally {
            platform = false
          }
        },
        apply(el: HTMLElement) {
          if (!platform) {
            setShown(el, store.get().open, element("trigger"))
          }
        },
        completed: (open: boolean) => options().onOpenChangeComplete?.(open),
      },
    }
  },
  slots: (slot) => ({
    trigger: slot<{ disabled?: boolean }, { open: boolean }>({
      props: { disabled: "boolean" },
      state: (state) => ({ open: state.open }),
      attrs: (_state, { id, props }) => ({
        id: `${id}-trigger`,
        type: "button",
        "aria-haspopup": "menu",
        commandfor: `${id}-content`,
        command: "toggle-popover",
        style: anchorStyle(id),
        disabled: props.disabled ? "" : undefined,
      }),
      press({ api, el }, event) {
        if (!el) {
          return
        }
        focusPressed(el)
        // The platform sends the menu a `command`, which its content hears.
        if (!invokes(el, api.internal.content())) {
          api.internal.press(event)
        }
      },
      on: {
        keydown(event, { api, el }) {
          if (el && (event as KeyboardEvent).key === "ArrowDown") {
            event.preventDefault()
            api.internal.enter(el)
          }
        },
      },
      bind: (el, { store }) => reflect(el, store, (state) => openState(state.open, true)),
    }),
    content: slot<Placement, { open: boolean }>({
      props: placementProps,
      state: (state) => ({ open: state.open }),
      attrs: (_state, { id, props }) => ({
        id: `${id}-content`,
        popover: "auto",
        style: placementStyle(id, { align: "start", ...props }),
      }),
      on: {
        // The trigger's command, or any button's on the page that names the menu.
        command(event, { el, api }) {
          if (!el || event.target !== el) {
            return
          }
          const { command, source } = event as Event & { command?: string; source?: Element | null }
          const click = clickOn(source)
          if (command === "toggle-popover") {
            event.preventDefault()
            api.internal.press(click)
          } else if (command === "show-popover" || command === "hide-popover") {
            event.preventDefault()
            api.setOpen(command === "show-popover", click ? { reason: "trigger-press", event: click } : {})
          }
        },
        // Tab leaves the menu, which closes behind it.
        focusout(event, { el, api }) {
          const next = (event as FocusEvent).relatedTarget
          if (el && api.isOpen() && next instanceof Node && !el.contains(next) && next !== api.internal.trigger()) {
            api.setOpen(false, { reason: "focus-out", event })
          }
        },
      },
      bind(el, part) {
        const { store, api } = part
        const unfollow = followPopover(el, {
          subscribe: (listener) => store.subscribe(listener),
          isOpen: () => store.get().open,
          platform: api.internal.platform,
          apply: api.internal.apply,
          anchor: api.internal.trigger,
          placement: () => ({ align: "start", ...part.props }),
          completed: api.internal.completed,
        })
        // Focus moves once it's open: a `command` comes before that.
        const toggled = (event: Event) => {
          if ((event as ToggleEvent).newState === "open") {
            api.internal.entered()
          }
        }
        el.addEventListener("toggle", toggled)
        const unreflect = reflect(el, store, (state) => openState(state.open))
        return () => {
          el.removeEventListener("toggle", toggled)
          unfollow()
          unreflect()
        }
      },
    }),
    items: slot({
      // The browser moves focus between the items with the arrow keys, and
      // gives the group and its items their menu roles.
      attrs: (_state, { id }) => ({ focusgroup: "menu nomemory", "aria-labelledby": `${id}-trigger` }),
      bind(el, { api }) {
        if (supportsFocusgroup()) {
          return
        }
        // Where it doesn't: the roles, and the keys.
        el.setAttribute("role", "menu")
        const keys = (event: KeyboardEvent) => {
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
            return
          }
          const list = api.internal.items()
          const current = list.indexOf(el.ownerDocument.activeElement as HTMLElement)
          if (current < 0) {
            return
          }
          const next =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? list.length - 1
                : (current + (event.key === "ArrowUp" ? -1 : 1) + list.length) % list.length
          event.preventDefault()
          event.stopImmediatePropagation()
          list[next]?.focus({ preventScroll: true })
        }
        el.addEventListener("keydown", keys, true)
        return () => {
          el.removeEventListener("keydown", keys, true)
          el.removeAttribute("role")
        }
      },
    }),
    item: slot<ItemProps>({
      // Each item is a part of its own.
      props: { id: "id", disabled: "boolean", closeOnSelect: "boolean", onSelect: "callback" },
      attrs: (_state, { props }) => ({
        // A disabled button takes no focus, so the arrow keys pass it. A link can only say it.
        disabled: props.disabled ? "" : undefined,
        "aria-disabled": props.disabled ? "true" : undefined,
        "data-disabled": props.disabled ? "" : undefined,
      }),
      on: {
        click(event, { api, el, props }) {
          if (props.disabled) {
            event.preventDefault()
            return
          }
          props.onSelect?.(event)
          if (props.closeOnSelect !== false) {
            // Focus inside the menu as it hides is what sends focus back to its trigger.
            if (el) {
              focusPressed(el)
            }
            api.setOpen(false, { reason: "item-press", event })
          }
        },
        // Hover and focus are one item, without a focus ring.
        pointermove(event, { el, props }) {
          if (el && !props.disabled && (event as PointerEvent).pointerType === "mouse" && el.ownerDocument.activeElement !== el) {
            el.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
          }
        },
      },
      bind(el) {
        if (supportsFocusgroup()) {
          return
        }
        // One Tab stop, the trigger: the arrow keys reach the items.
        const role = !el.hasAttribute("role")
        if (role) {
          el.setAttribute("role", "menuitem")
        }
        el.tabIndex = -1
        return () => {
          if (role) {
            el.removeAttribute("role")
          }
          el.removeAttribute("tabindex")
        }
      },
    }),
  }),
})

/**
 * The native menu: a `popover` its trigger toggles with a command, whose
 * items the browser moves between with the arrow keys, through `focusgroup`,
 * and which it places with CSS anchor positioning. `menu.Context` reports and
 * controls it, each part is a mixin on an element you write, and changes are
 * DOM events. An item is a `<button>` or a link: with no script, a link
 * still navigates and a form's button still submits.
 * @stable
 */
export const menu = createMixins(menuPrimitive)

const parts = createParts(menu, { trigger: "button", content: "div", items: "div", item: "button" })

/** A list of commands that opens from a button. The root renders no element. @stable */
export const Menu = parts.Root
/** The button that opens and closes the menu: `command="toggle-popover"` on the menu's id. @stable */
export const MenuTrigger = parts.Trigger
/** The menu's popover, placed by `side`, `align` and their offsets. @stable */
export const MenuContent = parts.Content
/** The group of items inside the popover: the `focusgroup`. Separate groups of items with `<hr aria-hidden="true">`. @stable */
export const MenuItems = parts.Items
/** One command: a `<button>`, or a link, with `onSelect`. @stable */
export const MenuItem = parts.Item
