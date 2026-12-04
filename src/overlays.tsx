import { overlays as sharedOverlays, type OverlayEntry, type Overlays } from "@ui-sdk/core/overlays"
import { toasterInternals } from "@ui-sdk/core/renderer"
import type { Toaster } from "@ui-sdk/core/toast"
import type { Handle } from "remix/component"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "./dialog.ts"
import { Region, type ToastRegionProps } from "./toast.tsx"

const noEntries: readonly OverlayEntry[] = []

/** Props of `OverlayHost`. */
export type OverlayHostProps = {
  /** The overlays to host, the shared ones unless given. */
  overlays?: Overlays
  /** Props for the toast region it renders while no `ToastRegion` is placed. */
  toast?: Omit<ToastRegionProps, "toaster">
}

/**
 * Renders what code opens without markup of its own: a toast region for
 * `toast()` while the page places none, and an alert dialog for each
 * `confirm()`. Put one near the root of the app. It renders nothing on a
 * server, since nothing is open there.
 * @stable
 */
export function OverlayHost(handle: Handle<OverlayHostProps>) {
  let mounted = false
  let attached: Overlays | undefined
  let detach: (() => void) | undefined
  let unsubscribe: (() => void) | undefined
  const connect = () => {
    const overlays = handle.props.overlays ?? sharedOverlays
    if (overlays === attached) {
      return
    }
    detach?.()
    unsubscribe?.()
    attached = overlays
    unsubscribe = overlays.subscribe(() => handle.update())
    detach = overlays.attachHost()
    mounted = true
    handle.update()
  }
  handle.signal.addEventListener(
    "abort",
    () => {
      unsubscribe?.()
      detach?.()
    },
    { once: true },
  )
  return () => {
    handle.queueTask(connect)
    const entries = mounted && attached ? attached.entries() : noEntries
    return entries.map((entry) => {
      if (entry.type === "toaster") {
        const { toaster } = entry.data as { toaster: Toaster<any> }
        return <HostedToaster key={entry.id} toaster={toaster} props={handle.props.toast} />
      }
      if (entry.type === "confirm") {
        return <HostedConfirm key={entry.id} entry={entry.data as ConfirmEntry} />
      }
      return null
    })
  }
}

function HostedToaster(
  handle: Handle<{ toaster: Toaster<any>; props?: Omit<ToastRegionProps, "toaster"> | undefined }>,
) {
  let watched: Toaster<any> | undefined
  let unsubscribe: (() => void) | undefined
  handle.signal.addEventListener("abort", () => unsubscribe?.(), { once: true })
  return () => {
    const { toaster, props } = handle.props
    if (toaster !== watched) {
      watched = toaster
      handle.queueTask(() => {
        unsubscribe?.()
        let placed = toasterInternals(toaster).hasPlacedRegion()
        unsubscribe = toaster.subscribe(() => {
          const next = toasterInternals(toaster).hasPlacedRegion()
          if (next !== placed) {
            placed = next
            handle.update()
          }
        })
      })
    }
    if (toasterInternals(toaster).hasPlacedRegion()) {
      return null
    }
    return <Region {...props} toaster={toaster} placed={false} />
  }
}

type ConfirmEntry = {
  controller: object
  payload?: {
    title?: string
    description?: string
    confirmLabel?: string
    cancelLabel?: string
  }
  open(): void
  done(): void
}

function HostedConfirm(handle: Handle<{ entry: ConfirmEntry }>) {
  let opened: ConfirmEntry | undefined
  return () => {
    const { entry } = handle.props
    if (entry !== opened) {
      opened = entry
      handle.queueTask(() => entry.open())
    }
    const question = entry.payload ?? {}
    return (
      <AlertDialog controller={entry.controller as never} onOpenChangeComplete={(open) => !open && entry.done()}>
        <AlertDialogContent>
          <AlertDialogTitle>{question.title}</AlertDialogTitle>
          {question.description && <AlertDialogDescription>{question.description}</AlertDialogDescription>}
          <div>
            <AlertDialogClose>{question.cancelLabel ?? "Cancel"}</AlertDialogClose>
            <AlertDialogClose value="confirm">{question.confirmLabel ?? "Continue"}</AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    )
  }
}

export { createOverlays, overlays } from "@ui-sdk/core/overlays"
export type * from "@ui-sdk/core/overlays"
