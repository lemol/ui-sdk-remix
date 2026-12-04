import {
  createToaster as createCoreToaster,
  toast as coreToast,
  toastRegion as toastRegionPrimitive,
  type Toast as ToastData,
  type ToastActionProps,
  type ToastButtonState,
  type ToastCloseProps,
  type ToastItem,
  type ToastRegionOptions,
  type ToastRegionState,
  type ToastState,
  type Toaster,
} from "@ui-sdk/core/toast"
import type { OptionsOf } from "@ui-sdk/core"
import type { Handle, RemixNode } from "remix/component"
import { createMixins, createContext, usePart, usePrimitive, type PartProps, type PrimitiveHandle } from "./primitive.tsx"
import type { Optional } from "./internal/forwardable.ts"

/**
 * The toast region: `toastRegion.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below render the same behavior. @stable
 */
export const toastRegion = createMixins(toastRegionPrimitive as ToastRegionTyped)

/**
 * The toast region's types, by its toasts' content: a title, description or
 * action label is a `T`, the `Content` of the toaster it shows. `T` is
 * inferred from `toastRegion.Context`'s `toaster`, and
 * `toastRegion.of<T>()` names it for reads: `RemixNode` by default, what
 * the shared `toast` takes.
 */
interface ToastRegionGeneric {
  T: unknown
  defaults: { T: RemixNode }
  options: RegionOptions<this["T"]>
  state: RegionStates<this["T"]>
}

type RegionOptions<T> = Omit<OptionsOf<typeof toastRegionPrimitive>, "toaster"> & { toaster?: Toaster<T> }
type RegionStates<T> = { region: Omit<ToastRegionState, "toasts"> & { toasts: readonly ToastItem<T>[] } }

type ToastRegionTyped = typeof toastRegionPrimitive & { generic?: ToastRegionGeneric }

type ToastScope = { region: PrimitiveHandle<typeof toastRegionPrimitive>; toast: ToastData<any> }

const ToastContext = createContext<ToastScope>("UiSdkToast")

function useToast(handle: Handle<any, any>, part: string): ToastScope {
  const scope = ToastContext.get(handle)
  if (!scope) {
    throw new Error(`${part} must be used inside <Toast>, in a <ToastRegion>.`)
  }
  return scope
}

/** Props of `ToastRegion`. */
export type ToastRegionProps = Omit<PartProps<"section", ToastRegionState>, "children"> &
  ToastRegionOptions & {
    /** Renders each toast. Without it, each toast renders its title, description, action and cancel. */
    children?: (toast: ToastData<RemixNode>, item: ToastItem<RemixNode>) => RemixNode
  }

/**
 * The region toasts show in, as a landmark. Renders where it's written; core
 * keeps it in the top layer so toasts show over open dialogs.
 * @internal Used by `ToastRegion` and `OverlayHost`.
 */
export function Region(handle: Handle<ToastRegionProps & { placed?: boolean }>) {
  const region = usePrimitive(handle, toastRegionPrimitive, () => {
    const { toaster, side, align, maxVisible, expanded, shortcut, pendingAnnouncement, debug, placed } = handle.props
    return {
      toaster,
      side,
      align,
      maxVisible,
      expanded,
      shortcut,
      pendingAnnouncement,
      debug,
      placed,
      label: handle.props["aria-label"] as string | undefined,
    }
  })
  const view = usePart(handle, region, "region", "section")
  return () => {
    const {
      toaster: _toaster,
      side: _side,
      align: _align,
      maxVisible: _maxVisible,
      expanded: _expanded,
      shortcut: _shortcut,
      pendingAnnouncement: _pending,
      debug: _debug,
      placed: _placed,
      "aria-label": _label,
      children,
      ...props
    } = handle.props
    const list = (state: ToastRegionState) => (
      <ol mix={region.part("list")}>
        {state.toasts.map((item) => (
          <ToastContext.Provider key={item.toast.id} value={{ region, toast: item.toast }}>
            {children ? children(item.toast as ToastData<RemixNode>, item as ToastItem<RemixNode>) : <DataToast />}
          </ToastContext.Provider>
        ))}
      </ol>
    )
    return view.render({}, { ...props, children: list } as never)
  }
}

/**
 * Where toasts show: a labelled landmark with a list of toasts, positioned by
 * `side` and `align`. Without children each toast renders its own data.
 * @stable
 */
export function ToastRegion(handle: Handle<ToastRegionProps>) {
  return () => <Region {...handle.props} placed />
}

function DataToast(handle: Handle) {
  return () => {
    const { toast } = useToast(handle, "Toast")
    return (
      <Toast>
        <div>
          {toast.title != null && <ToastTitle />}
          {toast.description != null && <ToastDescription />}
        </div>
        {toast.action && <ToastAction />}
        {toast.cancel && <ToastClose action={toast.cancel.onCancel}>{toast.cancel.label}</ToastClose>}
      </Toast>
    )
  }
}

/** One toast, in a region's list. @stable */
export function Toast(handle: Handle<PartProps<"li", ToastState>>) {
  const root = usePart(handle, toastRegionPrimitive, "root", "li")
  return () => {
    const { toast } = useToast(handle, "Toast")
    return root.render({ id: toast.id }, handle.props as never)
  }
}

function TextPart(handle: Handle<PartProps<"div"> & { text: "title" | "description" }>) {
  const title = usePart(handle, toastRegionPrimitive, "title", "div")
  const description = usePart(handle, toastRegionPrimitive, "description", "div")
  return () => {
    const { toast } = useToast(handle, "ToastTitle")
    const { text, ...props } = handle.props
    return (text === "title" ? title : description).render({ id: toast.id }, props as never)
  }
}

/** The toast's title, its `title` unless given children. @stable */
export function ToastTitle(handle: Handle<PartProps<"div">>) {
  return () => {
    const { toast } = useToast(handle, "ToastTitle")
    const content = handle.props.children ?? (toast.title as RemixNode)
    return content == null ? null : <TextPart {...handle.props} text="title" children={content} />
  }
}

/** The toast's description, its `description` unless given children. @stable */
export function ToastDescription(handle: Handle<PartProps<"div">>) {
  return () => {
    const { toast } = useToast(handle, "ToastDescription")
    const content = handle.props.children ?? (toast.description as RemixNode)
    return content == null ? null : <TextPart {...handle.props} text="description" children={content} />
  }
}

type ToastActionPropsOf = Omit<PartProps<"button", ToastButtonState>, "onAction"> & ToastActionProps

function ActionPart(handle: Handle<ToastActionPropsOf>) {
  const button = usePart(handle, toastRegionPrimitive, "action", "button")
  const link = usePart(handle, toastRegionPrimitive, "action", "a")
  const made = `ui-sdk-${handle.id}`
  return () => {
    const { toast } = useToast(handle, "ToastAction")
    const { onAction, dismiss, children, ...props } = handle.props
    const href = toast.action?.href
    const part = { id: made, toast: toast.id, onAction, dismiss }
    const element = {
      ...(href ? { href } : { type: "button" }),
      ...props,
      children: children ?? (toast.action?.label as RemixNode),
    }
    return (href ? link : button).render(part as never, element as never)
  }
}

/**
 * The toast's action, from its `action`, or `onAction`. It's a link when the
 * action has an `href`. A pending action keeps the toast open.
 * @stable
 */
export function ToastAction(handle: Handle<ToastActionPropsOf>) {
  return () => {
    const { toast } = useToast(handle, "ToastAction")
    return toast.action || handle.props.onAction ? <ActionPart {...handle.props} /> : null
  }
}

/** A button that dismisses the toast, after its `action` if given. @stable */
export function ToastClose(
  handle: Handle<Omit<PartProps<"button", ToastButtonState>, "action"> & Optional<ToastCloseProps>>,
) {
  const close = usePart(handle, toastRegionPrimitive, "close", "button")
  const made = `ui-sdk-${handle.id}`
  return () => {
    const { toast } = useToast(handle, "ToastClose")
    const { action, ...props } = handle.props
    return close.render({ id: made, toast: toast.id, action } as never, { type: "button", ...props } as never)
  }
}

/** The shared toaster: `toast("Saved")`, `toast.success(…)`, `toast.promise(…)`. @stable */
export const toast: Toaster<RemixNode> = coreToast as Toaster<RemixNode>

/** A toaster of your own, for a region of its own. @stable */
export const createToaster: <Content = RemixNode>(options?: Parameters<typeof createCoreToaster>[0]) => Toaster<Content> =
  createCoreToaster as never

export type * from "@ui-sdk/core/toast"
