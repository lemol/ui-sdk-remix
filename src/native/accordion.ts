import {
  type ChangeDetails,
  type ChangeOptions,
  type PrimitiveOptions,
  createChange,
  createController,
  definePrimitive,
  elements,
  sourceOf,
} from "@ui-sdk/core"
import {
  afterAnimations,
  disabledSummary,
  expectElement,
  openState,
  reflect,
  setDetails,
  settleLater,
} from "../internal/native.ts"
import { createMixins, createParts } from "../primitive.tsx"

/**
 * Why a native accordion's open items changed: a summary was pressed, or a
 * controller, an `api` call, a script or the browser itself changed them,
 * like find in page revealing a match inside an item.
 * @stable
 */
export type AccordionValueChangeReason = "trigger-press" | "imperative"

/** The reason and the event to report with a change. @stable */
export type AccordionChangeOptions = ChangeOptions<AccordionValueChangeReason>

/** Opens, closes and inspects a native accordion's items from outside it. Pass it as the `controller` option. @stable */
export type AccordionController<T extends string = string> = {
  getValue: () => T[]
  setValue: (value: T[], options?: AccordionChangeOptions) => boolean
  isOpen: (value: T) => boolean
  open: (value: T, options?: AccordionChangeOptions) => boolean
  close: (value: T, options?: AccordionChangeOptions) => boolean
  toggle: (value: T, options?: AccordionChangeOptions) => boolean
  focus: (value?: T) => void
}

/** Creates a controller for a native accordion. @stable */
export function createAccordionController<T extends string = string>(): AccordionController<T> {
  return createController<AccordionController<T>>()
}

/** The options a native accordion takes, as props on its `Context` or its root component. @stable */
export type AccordionOptions<T extends string = string> = PrimitiveOptions & {
  /** The open items' values. Pass it to control the accordion. */
  value?: T[]
  /** The items that start open, when uncontrolled: their `<details>` are rendered `open`. */
  defaultValue?: T[]
  /** Runs when the open items change. `details.reason` says why, and `details.cancel()` stops it. */
  onValueChange?: (value: T[], details: ChangeDetails<AccordionValueChangeReason>) => void
  /**
   * Whether several items can be open at once. Without it the items share a
   * `name`, and the browser closes the open one as another opens.
   * @defaultValue false
   */
  multiple?: boolean
  /**
   * Whether the open item can close, leaving none open, when only one opens at
   * a time. Before hydration the browser always lets it.
   * @defaultValue true
   */
  collapsible?: boolean
  /** Stops every summary from opening and closing its item. */
  disabled?: boolean
  /** A controller from `createAccordionController()`. */
  controller?: AccordionController<any>
}

type State = { value: string[]; multiple: boolean; collapsible: boolean; disabled: boolean }

type ItemState = { open: boolean; disabled: boolean }

type ItemProps = {
  /** The item's value, which the accordion's `value` lists while it's open. */
  value: string
  /** Stops this item's summary from opening and closing it. */
  disabled?: boolean
  /** Runs when this item opens or closes. */
  onOpenChange?: (open: boolean, details: ChangeDetails<AccordionValueChangeReason>) => void
  /** Runs once this item has finished opening or closing, after its transitions. */
  onOpenChangeComplete?: (open: boolean) => void
}

const fromItem = { kind: "string", from: "item" } as const

const accordionPrimitive = definePrimitive({
  name: "accordion",
  options: {
    value: "value",
    defaultValue: "value",
    onValueChange: "callback",
    multiple: "boolean",
    collapsible: "boolean",
    disabled: "boolean",
    controller: "value",
  },
  state: (options: AccordionOptions): State => ({
    value: options.value ?? options.defaultValue ?? [],
    multiple: options.multiple ?? false,
    collapsible: options.collapsible ?? true,
    disabled: options.disabled ?? false,
  }),
  sync: (options) => ({
    multiple: options.multiple ?? false,
    collapsible: options.collapsible ?? true,
    disabled: options.disabled ?? false,
    ...(options.value === undefined ? {} : { value: options.value }),
  }),
  api(context) {
    const { id, store, element } = context
    const change = createChange(context)
    const items = () => elements<ItemProps>(context, "item")
    const itemOf = (key: string) => items().find((item) => item.key === key)
    const disabled = (key: string) => store.get().disabled || !!itemOf(key)?.props.disabled

    function setValue(value: string[], { reason = "imperative", event }: AccordionChangeOptions = {}): boolean {
      const before = store.get().value
      if (before.length === value.length && before.every((key) => value.includes(key))) {
        return false
      }
      const details: { reason: AccordionValueChangeReason; event?: Event } = { reason }
      if (event) {
        details.event = event
      }
      // Each item hears of its own change first, and can refuse it.
      for (const key of new Set([...before, ...value])) {
        const open = value.includes(key)
        if (open === before.includes(key)) {
          continue
        }
        const onOpenChange = itemOf(key)?.props.onOpenChange
        if (onOpenChange) {
          let canceled = false
          onOpenChange(open, { ...details, source: event ? sourceOf(event) : "programmatic", cancel: () => (canceled = true) } as never)
          if (canceled) {
            return false
          }
        }
      }
      return change("value", value, details)
    }

    const isOpen = (key: string) => store.get().value.includes(key)
    function set(key: string, open: boolean, cause?: AccordionChangeOptions): boolean {
      if (isOpen(key) === open) {
        return false
      }
      const { value, multiple } = store.get()
      return setValue(open ? (multiple ? [...value, key] : [key]) : value.filter((other) => other !== key), cause)
    }

    return {
      id,
      getValue: () => store.get().value,
      setValue,
      isOpen,
      open: (key: string, cause?: AccordionChangeOptions) => set(key, true, cause),
      close: (key: string, cause?: AccordionChangeOptions) => set(key, false, cause),
      toggle: (key: string, cause?: AccordionChangeOptions) => set(key, !isOpen(key), cause),
      focus: (key?: string) =>
        (key === undefined ? element("trigger") : itemOf(key)?.el.querySelector<HTMLElement>(":scope > summary"))?.focus(),
      internal: {
        keyOf: (value: unknown) => String(value),
        disabled,
        /** A summary's press: it opens its item, or closes it where the accordion lets the last one close. */
        press(key: string, event: Event) {
          if (disabled(key)) {
            return
          }
          const { multiple, collapsible } = store.get()
          if (isOpen(key) && !multiple && !collapsible) {
            return
          }
          set(key, !isOpen(key), { reason: "trigger-press", event })
        },
        completed: (key: string, open: boolean) => itemOf(key)?.props.onOpenChangeComplete?.(open),
      },
    }
  },
  slots: (slot) => {
    const itemState = (state: State, key: string, own?: boolean): ItemState => ({
      open: state.value.includes(key),
      disabled: state.disabled || !!own,
    })
    return {
      root: slot<{}, { value: string[]; disabled: boolean; multiple: boolean }>({
        state: ({ value, disabled, multiple }) => ({ value, disabled, multiple }),
        attrs: (state) => ({ "data-disabled": state.disabled ? "" : undefined }),
      }),
      item: slot<ItemProps, ItemState>({
        props: { value: "id", disabled: "boolean", onOpenChange: "callback", onOpenChangeComplete: "callback" },
        state: (state, { key, props }) => itemState(state, key, props.disabled),
        attrs: (state, { id, key, props }) => ({
          // Items that share a `name` open one at a time, with no script.
          name: state.multiple ? undefined : id,
          open: state.value.includes(key) ? "" : undefined,
          "data-disabled": state.disabled || props.disabled ? "" : undefined,
        }),
        bind(el, { store, api, key }) {
          expectElement(el, "details", "An accordion's item")
          let settle: (() => void) | undefined
          let shown = (el as HTMLDetailsElement).open
          const follow = () => {
            const open = store.get().value.includes(key)
            setDetails(el, open)
            if (shown !== open) {
              shown = open
              settle?.()
              settle = afterAnimations(el, () => api.internal.completed(key, shown), true)
            }
          }
          // The browser or a script changed it: find in page, `open = true`, a
          // summary before hydration, or the item that shares its `name`
          // opening. Refused, or controlled and not followed, it goes back.
          const toggled = () => {
            const { open } = el as HTMLDetailsElement
            if (open !== api.isOpen(key)) {
              if (open) {
                api.open(key)
              } else {
                api.close(key)
              }
              settleLater(follow)
            }
          }
          el.addEventListener("toggle", toggled)
          toggled()
          const stop = store.subscribe(follow)
          const unreflect = reflect(el, store, (state) => openState(state.value.includes(key)))
          return () => {
            el.removeEventListener("toggle", toggled)
            settle?.()
            stop()
            unreflect()
          }
        },
      }),
      trigger: slot<{ value?: string; disabled?: boolean }, ItemState>({
        props: { value: fromItem, disabled: "boolean" },
        state: (state, { key, props, api }) => itemState(state, key, props.disabled || api.internal.disabled(key)),
        attrs: (state, { key, props, api }) =>
          disabledSummary(state.disabled || !!props.disabled || api.internal.disabled(key)),
        on: {
          // A `<summary>`'s click is what toggles its `<details>`: the part does
          // it instead, through the store, so the change can be refused.
          click(event, { api, key, props }) {
            if (event.defaultPrevented) {
              return
            }
            event.preventDefault()
            if (!props.disabled) {
              api.internal.press(key, event)
            }
          },
        },
        bind(el, { store, key }) {
          expectElement(el, "summary", "An accordion's trigger")
          return reflect(el, store, (state) => openState(state.value.includes(key)))
        },
      }),
      header: slot<{ value?: string }, ItemState>({
        props: { value: fromItem },
        state: (state, { key }) => itemState(state, key),
      }),
      panel: slot<{ value?: string }, ItemState>({
        props: { value: fromItem },
        state: (state, { key }) => itemState(state, key),
        bind: (el, { store, key }) => reflect(el, store, (state) => openState(state.value.includes(key))),
      }),
    }
  },
})

/**
 * The native accordion: a `<details>` per item, which share a `name` so the
 * browser keeps one open at a time. `accordion.Context` reports and controls
 * the open items, each part is a mixin on an element you write, and changes
 * are DOM events. It opens and closes from the server's HTML alone.
 * @stable
 */
export const accordion = createMixins(accordionPrimitive)

const parts = createParts(accordion, {
  root: "div",
  item: "details",
  trigger: "summary",
  header: "h3",
  panel: "div",
})

/** A stack of items that open and close. @stable */
export const Accordion = parts.Root
/** One item: a `<details>`, with its `value`. @stable */
export const AccordionItem = parts.Item
/** The `<summary>` that opens and closes its item. @stable */
export const AccordionTrigger = parts.Trigger
/** A heading for the item's title, inside its trigger. @stable */
export const AccordionHeader = parts.Header
/** The content its item shows and hides. @stable */
export const AccordionPanel = parts.Panel
