import {
  type ChangeDetails,
  type ChangeOptions,
  type PrimitiveOptions,
  createChange,
  createController,
  definePrimitive,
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
 * Why a native collapsible opened or closed: its summary was pressed, or a
 * controller, an `api` call, a script or the browser itself changed it, like
 * find in page revealing a match inside.
 * @stable
 */
export type CollapsibleOpenChangeReason = "trigger-press" | "imperative"

/** The reason and the event to report with a change. @stable */
export type CollapsibleChangeOptions = ChangeOptions<CollapsibleOpenChangeReason>

/** Opens, closes and inspects a native collapsible from outside it. Pass it as the `controller` option. @stable */
export type CollapsibleController = {
  isOpen: () => boolean
  setOpen: (open: boolean, options?: CollapsibleChangeOptions) => boolean
  open: (options?: CollapsibleChangeOptions) => boolean
  close: (options?: CollapsibleChangeOptions) => boolean
  toggle: (options?: CollapsibleChangeOptions) => boolean
  focus: () => void
}

/** Creates a controller for a native collapsible. @stable */
export function createCollapsibleController(): CollapsibleController {
  return createController<CollapsibleController>()
}

/** The options a native collapsible takes, as props on its `Context` or its root component. @stable */
export type CollapsibleOptions = PrimitiveOptions & {
  /** Whether it's open. Pass it to control the collapsible. */
  open?: boolean
  /** Whether it starts open, when uncontrolled: the `<details>` is rendered `open`. */
  defaultOpen?: boolean
  /** Runs when it opens or closes. `details.reason` says why, and `details.cancel()` stops it. */
  onOpenChange?: (open: boolean, details: ChangeDetails<CollapsibleOpenChangeReason>) => void
  /** Runs once it has finished opening or closing, after its transitions. */
  onOpenChangeComplete?: (open: boolean) => void
  /** Stops the summary from opening and closing it. */
  disabled?: boolean
  /** A controller from `createCollapsibleController()`. */
  controller?: CollapsibleController
}

type State = { open: boolean; disabled: boolean }

const collapsiblePrimitive = definePrimitive({
  name: "collapsible",
  options: {
    open: "boolean",
    defaultOpen: "boolean",
    onOpenChange: "callback",
    onOpenChangeComplete: "callback",
    disabled: "boolean",
    controller: "value",
  },
  state: (options: CollapsibleOptions): State => ({
    open: options.open ?? options.defaultOpen ?? false,
    disabled: options.disabled ?? false,
  }),
  sync: (options) => ({
    disabled: options.disabled ?? false,
    ...(options.open === undefined ? {} : { open: options.open }),
  }),
  api(context) {
    const { id, store, options, element } = context
    const change = createChange(context)
    const setOpen = (open: boolean, { reason = "imperative", event }: CollapsibleChangeOptions = {}) =>
      store.get().open !== open && change("open", open, { reason, event })
    return {
      id,
      isOpen: () => store.get().open,
      setOpen,
      open: (cause?: CollapsibleChangeOptions) => setOpen(true, cause),
      close: (cause?: CollapsibleChangeOptions) => setOpen(false, cause),
      toggle: (cause?: CollapsibleChangeOptions) => setOpen(!store.get().open, cause),
      focus: () => element("trigger")?.focus(),
      internal: { completed: (open: boolean) => options().onOpenChangeComplete?.(open) },
    }
  },
  slots: (slot) => ({
    root: slot<{}, State>({
      state: (state) => state,
      // `open` is the element's own state: rendered, it starts open with no script.
      attrs: (state) => ({ open: state.open ? "" : undefined, "data-disabled": state.disabled ? "" : undefined }),
      bind(el, { store, api }) {
        expectElement(el, "details", "The collapsible's root")
        let settle: (() => void) | undefined
        let shown = (el as HTMLDetailsElement).open
        const follow = () => {
          setDetails(el, store.get().open)
          if (shown !== store.get().open) {
            shown = store.get().open
            settle?.()
            settle = afterAnimations(el, () => api.internal.completed(shown), true)
          }
        }
        // The browser or a script opened it: find in page, `open = true`, the
        // summary before hydration. Refused, or controlled and not followed,
        // the element goes back a frame later.
        const toggled = () => {
          const { open } = el as HTMLDetailsElement
          if (open !== store.get().open) {
            api.setOpen(open)
            settleLater(follow)
          }
        }
        el.addEventListener("toggle", toggled)
        toggled()
        const stop = store.subscribe(follow)
        const unreflect = reflect(el, store, (state) => openState(state.open))
        return () => {
          el.removeEventListener("toggle", toggled)
          settle?.()
          stop()
          unreflect()
        }
      },
    }),
    trigger: slot<{}, State>({
      state: (state) => state,
      attrs: (state) => disabledSummary(state.disabled),
      on: {
        // A `<summary>`'s click is what toggles its `<details>`: the part does
        // it instead, through the store, so the change can be refused.
        click(event, { api, store }) {
          if (event.defaultPrevented) {
            return
          }
          event.preventDefault()
          if (!store.get().disabled) {
            api.toggle({ reason: "trigger-press", event })
          }
        },
      },
      bind(el, { store }) {
        expectElement(el, "summary", "The collapsible's trigger")
        return reflect(el, store, (state) => openState(state.open))
      },
    }),
    panel: slot<{}, State>({
      state: (state) => state,
      attrs: (_state, { id }) => ({ id: `${id}-panel` }),
      bind: (el, { store }) => reflect(el, store, (state) => openState(state.open)),
    }),
  }),
})

/**
 * The native collapsible: a `<details>` the browser opens and closes from its
 * `<summary>`, and searches with find in page. `collapsible.Context` reports
 * and controls it, each part is a mixin on an element you write, and changes
 * are DOM events. It opens and closes from the server's HTML alone.
 * @stable
 */
export const collapsible = createMixins(collapsiblePrimitive)

const parts = createParts(collapsible, { root: "details", trigger: "summary", panel: "div" })

/** A `<details>` its summary shows and hides. @stable */
export const Collapsible = parts.Root
/** The `<summary>` that opens and closes it. @stable */
export const CollapsibleTrigger = parts.Trigger
/** The content the summary shows and hides. @stable */
export const CollapsiblePanel = parts.Panel
