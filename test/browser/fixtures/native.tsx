import { on, type Handle } from "remix/component"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  createDialogController,
  dialog,
} from "../../../src/native/dialog.ts"
import { log, mount } from "./mount.tsx"

/** A dialog from mixins, reporting its changes as events. */
function MixinDialog() {
  return () => (
    <section
      mix={dialog.onOpenChange((event) => {
        log(`dialog:${String(event.value)}:${event.reason}:${event.source}:${event.cause?.type}:${event.details.returnValue ?? ""}`)
      })}
    >
      <dialog.Context onOpenChangeComplete={(open) => log(`dialog-complete:${open}`)}>
        <button mix={dialog.trigger()}>Open settings</button>
        <dialog mix={dialog.content()}>
          <h2 mix={dialog.title()}>Settings</h2>
          <p mix={dialog.description()}>Change how the app looks.</p>
          <input aria-label="Name" autofocus />
          <button mix={dialog.close({ value: "saved" })}>Save</button>
          <form method="dialog">
            <button value="form">Close by form</button>
          </form>
        </dialog>
      </dialog.Context>
    </section>
  )
}

/** A dialog whose closing a listener refuses until it's unlocked. */
function LockedDialog(handle: Handle) {
  let locked = true
  return () => (
    <dialog.Context>
      {/* The event starts from the trigger, the first part in the page. */}
      <div
        mix={dialog.onOpenChange((event) => {
          if (!event.value && locked) {
            log(`locked:prevented:${event.reason}`)
            event.preventDefault()
          }
        })}
      >
        <button mix={dialog.trigger()}>Open locked</button>
      </div>
      <dialog aria-label="Locked" mix={dialog.content()}>
        <button mix={dialog.close()}>Try to close</button>
        <button
          mix={on("click", () => {
            locked = false
            void handle.update()
          })}
        >
          Unlock
        </button>
      </dialog>
    </dialog.Context>
  )
}

/** A dialog the app controls. */
function ControlledDialog(handle: Handle) {
  let open = false
  let follow = true
  return () => (
    <div>
      <button
        mix={on("click", () => {
          open = true
          void handle.update()
        })}
      >
        Open controlled
      </button>
      <output data-testid="controlled-open">{String(open)}</output>
      <dialog.Context
        open={open}
        onOpenChange={(next, details) => {
          log(`controlled:${next}:${details.reason}`)
          if (follow) {
            open = next
            void handle.update()
          }
        }}
      >
        <dialog aria-label="Controlled" mix={dialog.content()}>
          <button mix={dialog.close()}>Close controlled</button>
          <button
            mix={on("click", () => {
              follow = false
            })}
          >
            Stop following
          </button>
          <form method="dialog">
            <button>Submit controlled</button>
          </form>
        </dialog>
      </dialog.Context>
    </div>
  )
}

const remote = createDialogController<{ name: string }>()

declare global {
  /** Aborts the signal the last "Open with a signal" press opened the remote dialog with. */
  var abortRemote: (() => void) | undefined
}

/** A dialog opened from outside its Context, with a payload. */
function RemoteDialog(handle: Handle) {
  return () => (
    <div>
      <button
        mix={on("click", async () => {
          const result = await remote.open({ payload: { name: "Ada" } })
          log(`remote:${result.reason}:${result.returnValue ?? ""}`)
        })}
      >
        Open remote
      </button>
      <button
        mix={on("click", async () => {
          const aborter = new AbortController()
          globalThis.abortRemote = () => aborter.abort()
          const result = await remote.open({ payload: { name: "Signal" }, signal: aborter.signal })
          log(`signal:${result.reason}`)
        })}
      >
        Open with a signal
      </button>
      <button mix={dialog.trigger({ controller: remote, payload: { name: "Grace" } })}>Open for Grace</button>
      <dialog.Context controller={remote}>
        <RemoteContent />
      </dialog.Context>
    </div>
  )
}

function RemoteContent(handle: Handle) {
  return () => {
    const view = dialog.read(handle)
    const payload = view.state.payload as { name: string } | undefined
    return (
      <dialog aria-label="Remote" mix={dialog.content()}>
        <p data-testid="remote-payload">{payload?.name ?? "nobody"}</p>
        <button mix={dialog.close({ value: "done" })}>Done</button>
      </dialog>
    )
  }
}

/** An alert dialog: a press outside doesn't close it, and it can refuse Escape. */
function Alert(handle: Handle) {
  let dismissible = true
  return () => (
    <AlertDialog
      dismissible={dismissible}
      onOpenChange={(open, details) => log(`alert:${open}:${details.reason}`)}
      onDismissAttempt={(details) => log(`alert-attempt:${details.reason}`)}
    >
      <AlertDialogTrigger>Delete project</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Delete this project?</AlertDialogTitle>
        <AlertDialogDescription>This can't be undone.</AlertDialogDescription>
        <AlertDialogClose autofocus>Cancel</AlertDialogClose>
        <AlertDialogClose value="delete">Delete</AlertDialogClose>
        <button
          mix={on("click", () => {
            dismissible = false
            void handle.update()
          })}
        >
          Make it stay
        </button>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** A non-modal dialog, which opens in place with `show()`. */
function NonModal() {
  return () => (
    <dialog.Context modal={false} onOpenChange={(open, details) => log(`inline:${open}:${details.reason}`)}>
      <button mix={dialog.trigger()}>Open inline</button>
      <dialog aria-label="Inline" mix={dialog.content()}>
        <button mix={dialog.close()}>Close inline</button>
      </dialog>
    </dialog.Context>
  )
}

mount(
  <main>
    <MixinDialog />
    <LockedDialog />
    <ControlledDialog />
    <RemoteDialog />
    <Alert />
    <NonModal />
  </main>,
)
