import {
  type ChangeDetails,
  type ChangeSource,
  type DismissAttemptDetails,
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
import {
  afterAnimations,
  expectElement,
  focusPressed,
  invokes,
  isOutside,
  openState,
  reflect,
  settleLater,
  supportsClosedBy,
} from "../internal/native.ts"
import { clickOn, dismissal, trackLastInput } from "../internal/native-input.ts"
import { createMixins, createParts } from "../primitive.tsx"

/**
 * Why a native dialog opened or closed: a trigger or a Close part was
 * pressed, a form with `method="dialog"` closed it, the platform dismissed
 * it for Escape, Android's back or a press on its backdrop, or a controller
 * or `api` call changed it.
 * @stable
 */
export type DialogOpenChangeReason = "trigger-press" | "close-press" | "outside-press" | "escape-key" | "imperative"

/** Why the payload a native dialog shows changed. @stable */
export type DialogPayloadChangeReason = "trigger-press" | "imperative"

/** What `onOpenChange` receives after the new open state. @stable */
export type DialogOpenChangeDetails = ChangeDetails<DialogOpenChangeReason> & {
  /** What closed it reported: a Close part's `value`, the button that submitted a form with `method="dialog"`, or `close({ returnValue })`. */
  returnValue?: string
}

/**
 * Opens, closes and inspects a native dialog from outside it. Pass it as the
 * `controller` option. `open()` resolves once the dialog closes, with why and
 * any return value.
 * @stable
 */
export type DialogController<Payload = unknown> = PopupController<
  Payload,
  DialogOpenChangeReason,
  {},
  string,
  DialogPayloadChangeReason
>

/** Creates a controller for a native dialog. @stable */
export function createDialogController<Payload = unknown>(): DialogController<Payload> {
  return createController<DialogController<Payload>>()
}

/** Creates a controller for a native alert dialog. @stable */
export const createAlertDialogController = createDialogController

/**
 * The options a native dialog takes, as props on its `Context` or its root
 * component.
 * @stable
 */
export type DialogOptions = PrimitiveOptions & {
  /** Whether the dialog is open. Pass it to control the dialog. */
  open?: boolean
  /** Whether the dialog starts open, when uncontrolled. A modal dialog opens once its content is hydrated: HTML alone can't open one. */
  defaultOpen?: boolean
  /** Runs when the dialog wants to open or close. `details.reason` says why, and `details.cancel()` stops it. */
  onOpenChange?: (open: boolean, details: DialogOpenChangeDetails) => void
  /** Runs once the dialog has finished opening or closing, after its transitions. */
  onOpenChangeComplete?: (open: boolean) => void
  /** Runs when a trigger with another payload, or a controller's `open({ payload })`, changes what the content shows. */
  onPayloadChange?: (payload: unknown, details: ChangeDetails<DialogPayloadChangeReason>) => void
  /**
   * Whether it opens with `showModal()`: in the top layer, over a `::backdrop`,
   * with the rest of the page inert. Without it, it opens with `show()`, in
   * place, and its trigger needs hydration.
   * @defaultValue true
   */
  modal?: boolean
  /**
   * Whether Escape, a press outside and Android's back can close the dialog,
   * as its `closedby` says. Close parts, triggers and the controller always can.
   * @defaultValue true
   */
  dismissible?: boolean
  /**
   * Whether a press outside the dialog closes it.
   * @defaultValue true, and false for an alert dialog
   */
  closeOnOutsidePress?: boolean
  /** Runs when a dismissal was refused, because `dismissible` is false or an outside press doesn't close it. */
  onDismissAttempt?: (details: DismissAttemptDetails<"escape-key" | "outside-press">) => void
  /** A controller from `createDialogController()`, to open and close it from anywhere. */
  controller?: DialogController<any>
}

type State = {
  open: boolean
  modal: boolean
  closedBy: "any" | "closerequest" | "none"
  payload: unknown
  // Whether a title and a description are in the page. Null until the content
  // binds, like on a server, which points at both.
  titled: boolean | null
  described: boolean | null
}

/** What asks a native dialog to open or close: a controller's options, or a part's event. */
type Cause = { reason?: DialogOpenChangeReason; event?: Event | undefined; returnValue?: string | undefined }

type Closed = { reason: DialogOpenChangeReason; source: ChangeSource; returnValue?: string }

const pressedOutside = new WeakSet<HTMLElement>()
const submitted = new WeakMap<HTMLElement, Event>()

const closedByOf = (options: DialogOptions, alert: boolean): State["closedBy"] =>
  options.dismissible === false ? "none" : (options.closeOnOutsidePress ?? !alert) ? "any" : "closerequest"

function nativeDialog<Name extends string>(name: Name, alert: boolean, side?: string) {
  return definePrimitive({
    name,
    options: {
      open: "boolean",
      defaultOpen: "boolean",
      onOpenChange: "callback",
      onOpenChangeComplete: "callback",
      onPayloadChange: "callback",
      modal: "boolean",
      dismissible: "boolean",
      closeOnOutsidePress: "boolean",
      onDismissAttempt: "callback",
      controller: "value",
    },
    state: (options: DialogOptions): State => ({
      open: options.open ?? options.defaultOpen ?? false,
      modal: options.modal ?? true,
      closedBy: closedByOf(options, alert),
      payload: undefined,
      titled: null,
      described: null,
    }),
    sync: (options) => ({
      modal: options.modal ?? true,
      closedBy: closedByOf(options, alert),
      ...(options.open === undefined ? {} : { open: options.open }),
    }),
    api(context) {
      const { id, store, options, element } = context
      const change = createChange(context)
      trackLastInput()

      // What the next close passes to `el.close()`, and to whoever awaits `open()`.
      let closed: Closed | undefined
      const waiting = new Set<(result: PopupResult<DialogOpenChangeReason>) => void>()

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

      function setOpen(
        open: boolean,
        { reason = "imperative", event, returnValue }: Cause = {},
      ): boolean {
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

      function refuses(reason: "escape-key" | "outside-press"): boolean {
        const { dismissible = true, closeOnOutsidePress = !alert } = options()
        return !dismissible || (reason === "outside-press" && !closeOnOutsidePress)
      }

      return {
        id,
        isOpen: () => store.get().open,
        setOpen,
        open(given: PopupOpenOptions<unknown, DialogPayloadChangeReason> = {}) {
          const { payload, signal, anchor: _anchor, ...cause } = given
          return new Promise<PopupResult<DialogOpenChangeReason>>((resolve) => {
            if (signal?.aborted) {
              return resolve({ reason: "imperative", source: "programmatic" })
            }
            if ("payload" in given) {
              change("payload", payload, { reason: cause.reason ?? "imperative", event: cause.event })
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
        focus: () => element("trigger")?.focus(),
        internal: {
          content: () => element("content"),
          /** A trigger's press, or the `show-modal` command of any button that names the dialog. */
          press(source: EventTarget | null | undefined, event?: Event) {
            const trigger = elements<{ disabled?: boolean; payload?: unknown }>(context, "trigger").find(
              (part) => part.el === source,
            )
            if (trigger?.props.disabled) {
              return
            }
            if (store.get().open) {
              setOpen(false, { reason: "trigger-press", event })
              return
            }
            if (trigger && "payload" in trigger.props) {
              change("payload", trigger.props.payload, { reason: "trigger-press", event })
            }
            setOpen(true, { reason: "trigger-press", event })
          },
          /** Escape, Android's back or a press outside: closes it, or reports the attempt it refuses. */
          dismiss(reason: "escape-key" | "outside-press", event: Event | undefined) {
            // A press on a trigger is the trigger's to answer.
            const pressed = reason === "outside-press" && event?.target instanceof Node ? event.target : undefined
            if (pressed && elements(context, "trigger").some((part) => part.el.contains(pressed))) {
              return
            }
            if (refuses(reason)) {
              options().onDismissAttempt?.({ reason, event } as DismissAttemptDetails<"escape-key" | "outside-press">)
              return
            }
            setOpen(false, { reason, event })
          },
          /** Shows what the store holds, through the element's own methods. */
          apply(el: HTMLDialogElement) {
            const { open, modal } = store.get()
            if (open === el.open || !el.isConnected) {
              return
            }
            if (open) {
              // A value left by an earlier close would be read as this one's.
              el.returnValue = ""
              if (modal) {
                el.showModal()
              } else {
                el.show()
              }
            } else {
              el.close(closed?.returnValue)
            }
          },
          completed: (open: boolean) => options().onOpenChangeComplete?.(open),
        },
      }
    },
    slots: (slot) => ({
      trigger: slot<{ id?: string; disabled?: boolean; payload?: unknown }, { open: boolean }>({
        // Each trigger is a part of its own: one dialog can serve many.
        props: { id: "id", disabled: "boolean", payload: "value" },
        state: (state) => ({ open: state.open }),
        attrs: (state, { id, props }) => ({
          type: "button",
          "aria-haspopup": "dialog",
          // A modal dialog opens from HTML alone. `show()` has no command.
          commandfor: state.modal ? `${id}-content` : undefined,
          command: state.modal ? "show-modal" : undefined,
          disabled: props.disabled ? "" : undefined,
        }),
        press({ api, el }, event) {
          if (!el) {
            return
          }
          focusPressed(el)
          // The platform sends the dialog a `command`, which its content hears.
          if (!invokes(el, api.internal.content())) {
            api.internal.press(el, event)
          }
        },
        bind: (el, { store }) => reflect(el, store, (state) => openState(state.open, true)),
      }),
      content: slot<{ side?: string }, { open: boolean }>({
        ...(alert ? { role: "alertdialog" as const } : {}),
        // The edge a drawer comes from: only a name for its styles to read.
        props: { side: "string" },
        state: (state) => ({ open: state.open }),
        attrs: (state, { id, props }) => ({
          id: `${id}-content`,
          "data-side": props.side ?? side,
          closedby: state.closedBy,
          "aria-labelledby": state.titled === false ? undefined : `${id}-title`,
          "aria-describedby": state.described === false ? undefined : `${id}-description`,
        }),
        on: {
          // A button anywhere on the page that names the dialog, a part or not.
          command(event, { el, api }) {
            if (!el || event.target !== el) {
              return
            }
            const { command, source } = event as Event & { command?: string; source?: Element | null }
            // The change reports the click behind the command, as a part's press does.
            const cause = clickOn(source)
            if (command === "show-modal") {
              event.preventDefault()
              api.internal.press(source, cause)
            } else if (command === "close" || command === "request-close") {
              event.preventDefault()
              const value = (source as HTMLButtonElement | null)?.value
              api.setOpen(false, { reason: "close-press", event: cause, ...(value ? { returnValue: value } : {}) })
            }
          },
          // Escape, Android's back, or a press on the backdrop where `closedby` allows it.
          cancel(event, { el, api }) {
            if (!el || event.target !== el) {
              return
            }
            event.preventDefault()
            const { reason, event: press } = dismissal()
            api.internal.dismiss(reason, press)
          },
          // Whatever closed it without asking: a form with method="dialog", or a script.
          close(event, { el, api, store }) {
            if (!el || event.target !== el || !store.get().open) {
              return
            }
            const dialog = el as HTMLDialogElement
            const submit = submitted.get(el)
            submitted.delete(el)
            api.setOpen(false, {
              reason: submit ? "close-press" : "imperative",
              event: submit,
              ...(dialog.returnValue ? { returnValue: dialog.returnValue } : {}),
            })
            // Refused, or controlled and not followed: it opens again.
            settleLater(() => api.internal.apply(dialog))
          },
          submit(event, { el }) {
            const form = event.target as HTMLFormElement | null
            const submitter = (event as SubmitEvent).submitter as HTMLButtonElement | null
            if (el && (submitter?.formMethod || form?.method) === "dialog") {
              submitted.set(el, event)
            }
          },
          keydown(event, { el, api }) {
            // With `closedby="none"` the platform asks for nothing, so the attempt is read here.
            if (
              el &&
              (event as KeyboardEvent).key === "Escape" &&
              supportsClosedBy() &&
              (el as HTMLDialogElement & { closedBy?: string }).closedBy === "none" &&
              !el.querySelector(":popover-open")
            ) {
              api.internal.dismiss("escape-key", event)
            }
          },
          pointerdown(event, { el }) {
            if (el && event.target === el && isOutside(event, el)) {
              pressedOutside.add(el)
            } else if (el) {
              pressedOutside.delete(el)
            }
          },
          // A press that starts and ends on the backdrop. Where `closedby` lets
          // it close the dialog, the platform asks through `cancel`.
          pointerup(event, { el, api }) {
            if (!el) {
              return
            }
            const outside = pressedOutside.delete(el) && event.target === el && isOutside(event, el)
            const asked = supportsClosedBy() && (el as HTMLDialogElement & { closedBy?: string }).closedBy === "any"
            if (outside && !asked) {
              api.internal.dismiss("outside-press", event)
            }
          },
        },
        bind(el, { store, api }) {
          if (!expectElement(el, "dialog", `${name}.content()`)) {
            return
          }
          const dialog = el as HTMLDialogElement
          let shown = dialog.open
          let settle: (() => void) | undefined
          const follow = () => {
            api.internal.apply(dialog)
            if (dialog.open !== shown) {
              shown = dialog.open
              settle?.()
              settle = afterAnimations(dialog, () => api.internal.completed(shown))
            }
          }
          follow()
          const stop = store.subscribe(follow)
          const unreflect = reflect(el, store, (state) => openState(state.open))
          // Without `closedby`, a dialog shown with `show()` is asked nothing: Escape
          // sends it no `cancel`, and it has no backdrop to press. Both are read from the page.
          const page = el.ownerDocument
          const unasked = () => !supportsClosedBy() && dialog.open && !dialog.matches(":modal")
          const within = (event: Event) => event.target instanceof Node && dialog.contains(event.target)
          let outside = false
          const escape = (event: KeyboardEvent) => {
            if (event.key === "Escape" && unasked() && !dialog.querySelector(":popover-open")) {
              api.internal.dismiss("escape-key", event)
            }
          }
          const down = (event: Event) => {
            outside = unasked() && !within(event)
          }
          // A press that starts and ends outside it.
          const up = (event: Event) => {
            const started = outside
            outside = false
            if (started && unasked() && !within(event)) {
              api.internal.dismiss("outside-press", event)
            }
          }
          page.addEventListener("keydown", escape)
          page.addEventListener("pointerdown", down)
          page.addEventListener("pointerup", up)
          // Titles and descriptions inside have bound by now.
          const frame = requestAnimationFrame(() => {
            const { titled, described } = store.get()
            store.set({ titled: titled ?? false, described: described ?? false })
          })
          return () => {
            cancelAnimationFrame(frame)
            page.removeEventListener("keydown", escape)
            page.removeEventListener("pointerdown", down)
            page.removeEventListener("pointerup", up)
            settle?.()
            stop()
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
      close: slot<{ id?: string; value?: string }>({
        props: { id: "id", value: "string" },
        attrs: (_state, { id, props }) => ({
          type: "button",
          commandfor: `${id}-content`,
          command: "close",
          value: props.value,
        }),
        press({ api, el, props }, event) {
          if (el && !invokes(el, api.internal.content())) {
            api.setOpen(false, {
              reason: "close-press",
              event,
              ...(props.value === undefined ? {} : { returnValue: props.value }),
            })
          }
        },
      }),
    }),
  })
}

const tags = { trigger: "button", content: "dialog", title: "h2", description: "p", close: "button" } as const

/**
 * The native dialog: a `<dialog>` the browser opens, traps focus in and
 * dismisses. `dialog.Context` reports and controls it, each part is a mixin
 * on an element you write, and changes are DOM events. Its trigger and its
 * Close parts work from the server's HTML, before or without hydration.
 * @stable
 */
export const dialog = createMixins(nativeDialog("dialog", false))

/**
 * The native alert dialog: a `<dialog role="alertdialog">` a press outside
 * doesn't close.
 * @stable
 */
export const alertDialog = createMixins(nativeDialog("alert-dialog", true))

const parts = createParts(dialog, tags)

/** A window over the page, on a `<dialog>`. The root renders no element. @stable */
export const Dialog = parts.Root
/** The button that opens the dialog: `command="show-modal"` on the dialog's id. @stable */
export const DialogTrigger = parts.Trigger
/** The `<dialog>` itself. Style its backdrop with `::backdrop`. @stable */
export const DialogContent = parts.Content
/** The dialog's title, which names it. @stable */
export const DialogTitle = parts.Title
/** The dialog's description. @stable */
export const DialogDescription = parts.Description
/** A button that closes the dialog, with its `value` as the result. @stable */
export const DialogClose = parts.Close

const alertParts = createParts(alertDialog, tags)

/** A dialog that asks for a decision and that a press outside doesn't close. @stable */
export const AlertDialog = alertParts.Root
/** The button that opens the alert dialog. @stable */
export const AlertDialogTrigger = alertParts.Trigger
/** The `<dialog role="alertdialog">` itself. @stable */
export const AlertDialogContent = alertParts.Content
/** The alert dialog's title. @stable */
export const AlertDialogTitle = alertParts.Title
/** The alert dialog's description. @stable */
export const AlertDialogDescription = alertParts.Description
/** A button that closes the alert dialog with its `value`. @stable */
export const AlertDialogClose = alertParts.Close

/**
 * The native drawer: a `<dialog>` that comes from an edge of the screen.
 * Its content says which with `side`, as `data-side`, for your styles to
 * place and slide it; everything else is the dialog's.
 * @stable
 */
export const drawer = createMixins(nativeDialog("drawer", false, "bottom"))

const drawerParts = createParts(drawer, tags)

/** A panel from an edge of the screen, on a `<dialog>`. The root renders no element. @stable */
export const Drawer = drawerParts.Root
/** The button that opens the drawer. @stable */
export const DrawerTrigger = drawerParts.Trigger
/** The `<dialog>` itself, with `side`: `"bottom"` unless given. @stable */
export const DrawerContent = drawerParts.Content
/** The drawer's title. @stable */
export const DrawerTitle = drawerParts.Title
/** The drawer's description. @stable */
export const DrawerDescription = drawerParts.Description
/** A button that closes the drawer with its `value`. @stable */
export const DrawerClose = drawerParts.Close

/** Creates a controller for a native drawer. @stable */
export const createDrawerController = createDialogController
