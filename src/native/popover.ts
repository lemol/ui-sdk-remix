import {
  type ChangeDetails,
  type ChangeSource,
  type PopupController,
  type PopupOpenOptions,
  type PopupResult,
  type PrimitiveOptions,
  createChange,
  createController,
  definePrimitive,
  elements,
  sourceOf,
} from "@ui-sdk/core"
import { focusPressed, openState, reflect } from "../internal/native.ts"
import { clickOn, lastInput, pressing, trackLastInput } from "../internal/native-input.ts"
import {
  type Placement,
  anchorName,
  anchorStyle,
  followPopover,
  placementProps,
  placementStyle,
  setShown,
} from "../internal/native-popover.ts"
import { createMixins, createParts } from "../primitive.tsx"

/**
 * Why a native popover opened or closed: a trigger or a Close part was
 * pressed, the platform dismissed it for Escape or a press outside, or a
 * controller, an `api` call or a script changed it.
 * @stable
 */
export type PopoverOpenChangeReason = "trigger-press" | "close-press" | "outside-press" | "escape-key" | "imperative"

/** Why the payload a native popover shows changed. @stable */
export type PopoverPayloadChangeReason = "trigger-press" | "imperative"

/**
 * Opens, closes and inspects a native popover from outside it, and connects
 * triggers outside it. Pass it as the `controller` option.
 * @stable
 */
export type PopoverController<Payload = unknown> = PopupController<
  Payload,
  PopoverOpenChangeReason,
  {},
  string,
  PopoverPayloadChangeReason
>

/** Creates a controller for a native popover. @stable */
export function createPopoverController<Payload = unknown>(): PopoverController<Payload> {
  return createController<PopoverController<Payload>>()
}

/**
 * The options a native popover takes, as props on its `Context` or its root
 * component.
 * @stable
 */
export type PopoverOptions = PrimitiveOptions & {
  /** Whether the popover is open. Pass it to control the popover. */
  open?: boolean
  /** Whether the popover starts open, when uncontrolled. It opens once its content is hydrated: HTML alone can't open one. */
  defaultOpen?: boolean
  /**
   * Runs when the popover opens or closes. `details.reason` says why, and
   * `details.cancel()` stops it. The platform dismisses a popover without
   * asking, so a canceled dismissal shows it again.
   */
  onOpenChange?: (open: boolean, details: ChangeDetails<PopoverOpenChangeReason>) => void
  /** Runs once the popover has finished opening or closing, after its transitions. */
  onOpenChangeComplete?: (open: boolean) => void
  /** Runs when a trigger with another payload, or a controller's `open({ payload })`, changes what the content shows. */
  onPayloadChange?: (payload: unknown, details: ChangeDetails<PopoverPayloadChangeReason>) => void
  /**
   * Whether Escape and a press outside close the popover: `popover="auto"`,
   * which also closes the other popovers it isn't inside. Without it,
   * `popover="manual"`: only its trigger, a Close part and the controller close it.
   * @defaultValue true
   */
  dismissible?: boolean
  /** A controller from `createPopoverController()`, to open and close it from anywhere. */
  controller?: PopoverController<any>
}

type State = {
  open: boolean
  kind: "auto" | "manual"
  payload: unknown
  titled: boolean | null
  described: boolean | null
}

/** What asks a native popover to open or close: a controller's options, or a part's event. */
type Cause = { reason?: PopoverOpenChangeReason; event?: Event | undefined; returnValue?: string | undefined }

type Closed = { reason: PopoverOpenChangeReason; source: ChangeSource; returnValue?: string }

const popoverPrimitive = definePrimitive({
  name: "popover",
  options: {
    open: "boolean",
    defaultOpen: "boolean",
    onOpenChange: "callback",
    onOpenChangeComplete: "callback",
    onPayloadChange: "callback",
    dismissible: "boolean",
    controller: "value",
  },
  state: (options: PopoverOptions): State => ({
    open: options.open ?? options.defaultOpen ?? false,
    kind: options.dismissible === false ? "manual" : "auto",
    payload: undefined,
    titled: null,
    described: null,
  }),
  sync: (options) => ({
    kind: options.dismissible === false ? ("manual" as const) : ("auto" as const),
    ...(options.open === undefined ? {} : { open: options.open }),
  }),
  api(context) {
    const { id, store, options, element } = context
    const change = createChange(context)
    trackLastInput()

    // How the next close ends, for whoever awaits `open()`.
    let closed: Closed | undefined
    // The trigger that opened it last: what it sits against and returns focus to.
    let opener: HTMLElement | undefined
    // While the platform shows or hides it, the element is its own: `apply` waits.
    let platform = false
    const waiting = new Set<(result: PopupResult<PopoverOpenChangeReason, string>) => void>()

    let previous = store.get().open
    store.subscribe(() => {
      const { open } = store.get()
      if (open === previous) {
        return
      }
      previous = open
      if (open) {
        closed = undefined
        return
      }
      const result = closed ?? { reason: "imperative", source: "programmatic" }
      for (const resolve of [...waiting]) {
        resolve(result)
      }
      waiting.clear()
    })
    context.onDestroy(() => {
      for (const resolve of waiting) {
        resolve({ reason: "unmount", source: "programmatic" })
      }
      waiting.clear()
    })

    function setOpen(open: boolean, { reason = "imperative", event, returnValue }: Cause = {}): boolean {
      if (store.get().open === open) {
        return false
      }
      const before = closed
      if (!open) {
        closed = {
          reason,
          source: event ? sourceOf(event) : "programmatic",
          ...(returnValue === undefined ? {} : { returnValue }),
        }
      }
      const changed = change("open", open, {
        reason,
        event,
        ...(open || returnValue === undefined ? {} : { returnValue }),
      })
      if (!changed) {
        closed = before
      }
      return changed
    }

    const triggers = () => elements<{ disabled?: boolean; payload?: unknown }>(context, "trigger")
    const from = () => (opener?.isConnected ? opener : element("trigger"))

    // An opener that isn't one of its triggers, like a controller's `anchor`,
    // with the `anchor-name` it had: it's named while the popover sits against it.
    let borrowed: { el: HTMLElement; before: string } | undefined
    function giveBack() {
      if (borrowed) {
        const { el, before } = borrowed
        borrowed = undefined
        if (before) {
          el.style.setProperty("anchor-name", before)
        } else {
          el.style.removeProperty("anchor-name")
        }
      }
    }
    context.onDestroy(giveBack)

    /** Only what it opens from carries the anchor's name. */
    function nameAnchor() {
      const anchor = from()
      const parts = triggers()
      for (const { el } of parts) {
        el.style.setProperty("anchor-name", el === anchor || !anchor ? anchorName(id) : "none")
      }
      if (borrowed && borrowed.el !== anchor) {
        giveBack()
      }
      if (anchor && !parts.some(({ el }) => el === anchor)) {
        borrowed ??= { el: anchor, before: anchor.style.getPropertyValue("anchor-name") }
        anchor.style.setProperty("anchor-name", anchorName(id))
      }
    }

    return {
      id,
      isOpen: () => store.get().open,
      setOpen,
      open(given: PopupOpenOptions<unknown, PopoverPayloadChangeReason> = {}) {
        const { payload, signal, anchor, ...cause } = given
        return new Promise<PopupResult<PopoverOpenChangeReason, string>>((resolve) => {
          if (signal?.aborted) {
            return resolve({ reason: "imperative", source: "programmatic" })
          }
          if ("payload" in given) {
            change("payload", payload, { reason: cause.reason ?? "imperative", event: cause.event })
          }
          if (anchor instanceof HTMLElement) {
            opener = anchor
          }
          if (!setOpen(true, cause) && !store.get().open) {
            return resolve({ reason: "imperative", source: "programmatic" })
          }
          // The signal is this opening's: once it has closed, an abort closes nothing.
          const abort = () => setOpen(false)
          waiting.add((result) => {
            signal?.removeEventListener("abort", abort)
            resolve(result)
          })
          signal?.addEventListener("abort", abort, { once: true })
        })
      },
      close: (cause?: Cause) => setOpen(false, cause),
      toggle: (cause?: Cause) => setOpen(!store.get().open, cause),
      getPayload: () => store.get().payload,
      focus: () => from()?.focus(),
      internal: {
        content: () => element("content"),
        opener: from,
        /** A trigger's press: it toggles the popover, which then sits against that trigger. */
        press(source: HTMLElement, event?: Event) {
          const trigger = triggers().find((part) => part.el === source)
          if (trigger?.props.disabled) {
            return
          }
          if (store.get().open && (opener === source || !opener)) {
            setOpen(false, { reason: "trigger-press", event })
            return
          }
          if (trigger && "payload" in trigger.props) {
            change("payload", trigger.props.payload, { reason: "trigger-press", event })
          }
          opener = source
          if (!setOpen(true, { reason: "trigger-press", event }) && store.get().open) {
            // Open already, for another trigger: it moves to this one.
            nameAnchor()
          }
        },
        /**
         * The platform is about to show or hide it on its own: another button
         * that names it, a script, or a dismissal. Returns whether it may.
         */
        platform(open: boolean, source: Element | null | undefined): boolean {
          platform = true
          try {
            const click = clickOn(source)
            if (open) {
              if (source instanceof HTMLElement) {
                opener = source
              }
              return setOpen(true, click ? { reason: "trigger-press", event: click } : {})
            }
            // A press on a trigger is the trigger's to answer, with its click.
            if (!click && triggers().some(({ el }) => pressing(el))) {
              return false
            }
            const input = lastInput()
            return setOpen(
              false,
              click
                ? { reason: "close-press", event: click }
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
        /** Shows what the store holds, through the element's own methods. */
        apply(el: HTMLElement) {
          if (platform) {
            return
          }
          if (store.get().open) {
            nameAnchor()
            setShown(el, true, from())
          } else {
            setShown(el, false)
          }
        },
        completed: (open: boolean) => options().onOpenChangeComplete?.(open),
      },
    }
  },
  slots: (slot) => ({
    trigger: slot<{ id?: string; disabled?: boolean; payload?: unknown }, { open: boolean }>({
      // Each trigger is a part of its own: one popover can serve many.
      props: { id: "id", disabled: "boolean", payload: "value" },
      state: (state) => ({ open: state.open }),
      attrs: (_state, { id, props }) => ({
        type: "button",
        "aria-haspopup": "dialog",
        popovertarget: `${id}-content`,
        style: anchorStyle(id),
        disabled: props.disabled ? "" : undefined,
      }),
      // Hydrated, the press is the part's: it can be refused, and it says who pressed.
      press({ api, el }, event) {
        if (el) {
          event?.preventDefault()
          focusPressed(el)
          api.internal.press(el, event)
        }
      },
      bind: (el, { store }) => reflect(el, store, (state) => openState(state.open, true)),
    }),
    content: slot<Placement, { open: boolean }>({
      role: "dialog",
      props: placementProps,
      state: (state) => ({ open: state.open }),
      attrs: (state, { id, props }) => ({
        id: `${id}-content`,
        popover: state.kind,
        style: placementStyle(id, props),
        "aria-labelledby": state.titled === false ? undefined : `${id}-title`,
        "aria-describedby": state.described === false ? undefined : `${id}-description`,
      }),
      bind(el, part) {
        const { store, api } = part
        const unfollow = followPopover(el, {
          subscribe: (listener) => store.subscribe(listener),
          isOpen: () => store.get().open,
          platform: api.internal.platform,
          apply: api.internal.apply,
          anchor: api.internal.opener,
          placement: () => part.props,
          completed: api.internal.completed,
        })
        const unreflect = reflect(el, store, (state) => openState(state.open))
        const frame = requestAnimationFrame(() => {
          const { titled, described } = store.get()
          store.set({ titled: titled ?? false, described: described ?? false })
        })
        return () => {
          cancelAnimationFrame(frame)
          unfollow()
          unreflect()
        }
      },
    }),
    title: slot({
      attrs: (_state, { id }) => ({ id: `${id}-title` }),
      bind(_el, { store }) {
        store.set({ titled: true })
        return () => store.set({ titled: false })
      },
    }),
    description: slot({
      attrs: (_state, { id }) => ({ id: `${id}-description` }),
      bind(_el, { store }) {
        store.set({ described: true })
        return () => store.set({ described: false })
      },
    }),
    close: slot<{ id?: string }>({
      props: { id: "id" },
      attrs: (_state, { id }) => ({
        type: "button",
        popovertarget: `${id}-content`,
        popovertargetaction: "hide",
      }),
      press({ api, el }, event) {
        event?.preventDefault()
        // Focus inside the popover as it hides is what sends focus back to its trigger.
        if (el) {
          focusPressed(el)
        }
        api.setOpen(false, { reason: "close-press", event })
      },
    }),
  }),
})

/**
 * The native popover: an element with `popover` the browser shows in the top
 * layer, dismisses, and places against its trigger with CSS anchor
 * positioning. `popover.Context` reports and controls it, each part is a mixin
 * on an element you write, and changes are DOM events. Its trigger and its
 * Close parts work from the server's HTML, before or without hydration.
 * @stable
 */
export const popover = createMixins(popoverPrimitive)

const parts = createParts(popover, { trigger: "button", content: "div", title: "h2", description: "p", close: "button" })

/** Content that opens from a trigger, next to it. The root renders no element. @stable */
export const Popover = parts.Root
/** The button that opens and closes the popover: `popovertarget` on the popover's id. @stable */
export const PopoverTrigger = parts.Trigger
/** The popover itself, an element with `popover`, placed by `side`, `align` and their offsets. @stable */
export const PopoverContent = parts.Content
/** The popover's title, which names it. @stable */
export const PopoverTitle = parts.Title
/** The popover's description. @stable */
export const PopoverDescription = parts.Description
/** A button that closes the popover. @stable */
export const PopoverClose = parts.Close
