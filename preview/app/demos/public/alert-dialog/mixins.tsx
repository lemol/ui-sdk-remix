import { clientEntry, css, type Handle } from "remix/component"
import { alertDialog } from "ui-sdk-remix/alert-dialog"

const actions = css({ display: "flex", justifyContent: "flex-end", gap: "0.5rem" })

export const AlertDialogMixins = clientEntry(import.meta.url, function AlertDialogMixins(handle: Handle) {
  let outcome = "Signed in on 3 devices."

  return () => (
    <alertDialog.Context>
      <div
        style={{ display: "grid", justifyItems: "center", gap: "1rem" }}
        mix={alertDialog.onOpenChange((event) => {
          if (event.value) {
            return
          }
          // The Close part's `value` comes back as `returnValue`.
          const answer = (event.details as { returnValue?: string } | undefined)?.returnValue
          outcome = answer === "confirm" ? "Signed out everywhere but here." : `Kept every session (${event.reason}).`
          handle.update()
        })}
      >
        <button mix={alertDialog.trigger()}>Sign out other devices</button>
        <div mix={alertDialog.backdrop()} />
        <div mix={alertDialog.content()}>
          <h2 mix={alertDialog.title()}>Sign out of your other devices?</h2>
          <p mix={alertDialog.description()}>Your phone and tablet will need your password again.</p>
          <div mix={actions}>
            <button mix={alertDialog.close({ value: "cancel" })}>Keep them</button>
            <button mix={alertDialog.close({ value: "confirm" })} data-variant="destructive">
              Sign out
            </button>
          </div>
        </div>
        <p style={{ margin: 0 }} aria-live="polite">
          {outcome}
        </p>
      </div>
    </alertDialog.Context>
  )
})
