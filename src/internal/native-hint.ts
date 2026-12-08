import {
  type ChangeDetails,
  type ChangeOptions,
  type PrimitiveOptions,
  type Side,
  createChange,
  createController,
  css,
  definePrimitive,
} from "@ui-sdk/core"
import { openState, reflect, supportsInterest } from "./native.ts"
import { lastInput, trackLastInput } from "./native-input.ts"
import {
  type Placement,
  anchorName,
  followPopover,
  placementProps,
  placementStyle,
  setShown,
} from "./native-popover.ts"

/**
 * The native hints, a tooltip and a hover card: a `popover="hint"` the
 * browser shows when its trigger gets interest, through `interestfor`.
 */

/**
 * Why a native hint opened or closed: the pointer came to rest on its
 * trigger or left, focus came to the trigger or left, Escape or a press
 * elsewhere dismissed it, or a controller, an `api` call or a script changed it.
 */
export type HintOpenChangeReason =
  | "trigger-hover"
  | "trigger-focus"
  | "focus-out"
  | "escape-key"
  | "outside-press"
  | "imperative"

/** The reason and the event to report with a change. */
export type HintChangeOptions = ChangeOptions<HintOpenChangeReason>

/** Opens, closes and inspects a native tooltip from outside it. Pass it as the `controller` option. */
export type HintController = {
  isOpen: () => boolean
  setOpen: (open: boolean, options?: HintChangeOptions) => boolean
  open: (options?: HintChangeOptions) => boolean
  close: (options?: HintChangeOptions) => boolean
}

/** Creates a controller for a native hint. */
export const hintController = (): HintController => createController<HintController>()

/** The options a native tooltip takes, as props on its `Context` or its root component. */
export type HintOptions = PrimitiveOptions & {
  /** Whether the tooltip is open. Pass it to control the tooltip. */
  open?: boolean
  /** Whether the tooltip starts open, when uncontrolled. It opens once its content is hydrated. */
  defaultOpen?: boolean
  /** Runs when the tooltip opens or closes. `details.reason` says why, and `details.cancel()` stops it. */
  onOpenChange?: (open: boolean, details: ChangeDetails<HintOpenChangeReason>) => void
  /** Runs once the tooltip has finished opening or closing, after its transitions. */
  onOpenChangeComplete?: (open: boolean) => void
  /**
   * Milliseconds the pointer rests on the trigger, or focus stays on it, before the tooltip opens: `interest-delay-start`.
   * @defaultValue 600 for a tooltip
   */
  delay?: number
  /**
   * Milliseconds before the tooltip closes once the pointer or focus has left the trigger and the tooltip: `interest-delay-end`.
   * @defaultValue 0
   */
  closeDelay?: number
  /** Stops the tooltip from opening. The trigger keeps working. */
  disabled?: boolean
  /**
   * Whether the tooltip names its trigger (`"label"`), like an icon button's, or describes it (`"description"`).
   * @defaultValue "description"
   */
  type?: "label" | "description"
  /** A controller from `createHintController()`. */
  controller?: HintController
}

type State = { open: boolean; delay: number; closeDelay: number; disabled: boolean; labels: boolean }


// The pointer needs a moment to cross the gap between a trigger and its tooltip.
const grace = 100

/** A hint's primitive, with what it does when the app doesn't say. */
export function nativeHint(name: string, defaults: { delay: number; closeDelay: number; side: Side }) {
  const shared = (options: HintOptions) => ({
    delay: options.delay ?? defaults.delay,
    closeDelay: options.closeDelay ?? defaults.closeDelay,
    disabled: options.disabled ?? false,
    labels: options.type === "label",
  })
  return definePrimitive({
  name,
  options: {
    open: "boolean",
    defaultOpen: "boolean",
    onOpenChange: "callback",
    onOpenChangeComplete: "callback",
    delay: "number",
    closeDelay: "number",
    disabled: "boolean",
    type: "string",
    controller: "value",
  },
  state: (options: HintOptions): State => ({
    open: options.open ?? options.defaultOpen ?? false,
    ...shared(options),
  }),
  sync: (options) => ({ ...shared(options), ...(options.open === undefined ? {} : { open: options.open }) }),
  api(context) {
    const { id, store, options, element } = context
    const change = createChange(context)
    trackLastInput()

    // What the pointer and focus last did on the trigger and the tooltip: why
    // the platform showed or hid it, which it doesn't say.
    let hover: PointerEvent | undefined
    let focus: FocusEvent | undefined
    let platform = false
    let timer: ReturnType<typeof setTimeout> | undefined
    context.onDestroy(() => clearTimeout(timer))

    function setOpen(open: boolean, { reason = "imperative", event }: HintChangeOptions = {}): boolean {
      if (store.get().open === open || (open && store.get().disabled)) {
        return false
      }
      return change("open", open, { reason, event })
    }

    const latest = (...events: (Event | undefined)[]) =>
      events.reduce<Event | undefined>((best, event) => (event && (!best || event.timeStamp >= best.timeStamp) ? event : best), undefined)

    /** Why it's opening or closing now, from what the user last did. */
    function cause(open: boolean): HintChangeOptions {
      const input = lastInput()
      if (open) {
        const event = latest(hover?.type === "pointerenter" ? hover : undefined, focus?.type === "focusin" ? focus : undefined)
        return event === focus && focus ? { reason: "trigger-focus", event: focus } : event ? { reason: "trigger-hover", event } : {}
      }
      const event = latest(
        hover?.type === "pointerleave" ? hover : undefined,
        focus?.type === "focusout" ? focus : undefined,
        input?.type === "pointerdown" || (input as KeyboardEvent | undefined)?.key === "Escape" ? input : undefined,
      )
      if (!event) {
        return {}
      }
      return event === focus
        ? { reason: "focus-out", event }
        : event === hover
          ? { reason: "trigger-hover", event }
          : { reason: event.type === "pointerdown" ? "outside-press" : "escape-key", event }
    }

    return {
      id,
      isOpen: () => store.get().open,
      setOpen,
      open: (given?: HintChangeOptions) => setOpen(true, given),
      close: (given?: HintChangeOptions) => setOpen(false, given),
      internal: {
        trigger: () => element("trigger"),
        /** Notes what the pointer or focus did, and, where the browser doesn't show interest itself, does it. */
        note(event: Event) {
          const entering = event.type === "pointerenter" || event.type === "focusin"
          if (event.type.startsWith("pointer")) {
            if ((event as PointerEvent).pointerType === "touch") {
              return
            }
            hover = event as PointerEvent
          } else {
            if (entering && !(event.target as Element).matches(":focus-visible")) {
              return
            }
            focus = event as FocusEvent
          }
          if (supportsInterest()) {
            return
          }
          clearTimeout(timer)
          const { delay, closeDelay } = store.get()
          const reason = event === focus ? (entering ? "trigger-focus" : "focus-out") : "trigger-hover"
          timer = setTimeout(
            () => setOpen(entering, { reason, event }),
            // Focus opens it at once; the pointer waits, and gets time to reach the tooltip.
            entering ? (event === focus ? 0 : delay) : Math.max(closeDelay, event === focus ? 0 : grace),
          )
        },
        platform(open: boolean): boolean {
          platform = true
          try {
            return setOpen(open, cause(open))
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
  slots: (slot) => {
    const noting = {
      pointerenter: (event: Event, { api }: { api: { internal: { note(event: Event): void } } }) => api.internal.note(event),
      pointerleave: (event: Event, { api }: { api: { internal: { note(event: Event): void } } }) => api.internal.note(event),
    }
    return {
      trigger: slot<{}, { open: boolean }>({
        state: (state) => ({ open: state.open }),
        attrs: (state, { id }) => ({
          interestfor: state.disabled ? undefined : `${id}-content`,
          // A tooltip describes its trigger, or names it: it never "expands" it.
          [state.labels ? "aria-labelledby" : "aria-describedby"]: `${id}-content`,
          style: css({
            "anchor-name": anchorName(id),
            "interest-delay-start": `${state.delay}ms`,
            "interest-delay-end": `${state.closeDelay}ms`,
          }),
        }),
        on: {
          ...noting,
          focusin: (event, { api }) => api.internal.note(event),
          focusout: (event, { api }) => api.internal.note(event),
        },
        bind: (el, { store }) => reflect(el, store, (state) => openState(state.open)),
      }),
      content: slot<Placement, { open: boolean }>({
        role: "tooltip",
        props: placementProps,
        state: (state) => ({ open: state.open }),
        attrs: (_state, { id, props }) => ({
          id: `${id}-content`,
          popover: "hint",
          style: placementStyle(id, { side: defaults.side, ...props }),
        }),
        // The pointer can rest on the tooltip itself without losing it.
        on: noting,
        bind(el, part) {
          const { store, api } = part
          const unfollow = followPopover(el, {
            subscribe: (listener) => store.subscribe(listener),
            isOpen: () => store.get().open,
            platform: api.internal.platform,
            apply: api.internal.apply,
            anchor: api.internal.trigger,
            placement: () => ({ side: defaults.side, ...part.props }),
            completed: api.internal.completed,
          })
          const unreflect = reflect(el, store, (state) => openState(state.open))
          // Where `popover` has no `hint`, it's a manual popover, which the platform never dismisses.
          const escape = (event: KeyboardEvent) => {
            if (event.key === "Escape" && store.get().open && el.popover !== "hint") {
              api.setOpen(false, { reason: "escape-key", event })
            }
          }
          el.ownerDocument.addEventListener("keydown", escape)
          return () => {
            el.ownerDocument.removeEventListener("keydown", escape)
            unfollow()
            unreflect()
          }
        },
      }),
    }
  },
})
}
