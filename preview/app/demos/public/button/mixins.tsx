import { clientEntry, css, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const busy = css({ "&[data-pending]": { cursor: "progress", opacity: 0.7 } })

/** The button's text, read from its state: pending, failed or ready. */
function Label(handle: Handle) {
  return () => {
    const state = button.read(handle).slotState("root")
    return state.pending ? "Syncing…" : state.error ? "Retry sync" : "Sync now"
  }
}

/** The last error the action threw, read from the nearest button. */
function Status(handle: Handle<{ syncs: number }>) {
  return () => {
    const { error } = button.read(handle).slotState("root")
    if (error) {
      return `Failed: ${error instanceof Error ? error.message : String(error)}`
    }
    return handle.props.syncs === 0 ? "Not synced yet." : `Synced ${handle.props.syncs} ${handle.props.syncs === 1 ? "time" : "times"}.`
  }
}

export const ButtonMixins = clientEntry(import.meta.url, function ButtonMixins(handle: Handle) {
  let attempts = 0
  let syncs = 0

  return () => (
    <button.Context
      action={async () => {
        // Pending until the Promise settles; every other attempt fails, and the error is the button's state.
        await wait(900)
        if (attempts++ % 2 === 0) {
          throw new Error("the server didn't answer")
        }
        syncs++
        handle.update()
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
        <button data-variant="solid" mix={[busy, button.root()]}>
          <Label />
        </button>
        <p aria-live="polite" style={{ margin: 0 }}>
          <Status syncs={syncs} />
        </p>
      </div>
    </button.Context>
  )
})
