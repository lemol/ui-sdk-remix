import { clientEntry, type Handle } from "remix/component"
import { alertDialog } from "ui-sdk-remix/alert-dialog/native"

export const NativeAlertDialogDemo = clientEntry(import.meta.url, function NativeAlertDialogDemo(handle: Handle) {
  let deleted = false

  return () => (
    <div style={{ display: "grid", justifyItems: "center", gap: "1rem" }}>
      <alertDialog.Context
        // A close button's `value` is the dialog's `returnValue`: it says which one closed it.
        onOpenChange={(open, details) => {
          if (!open && details.returnValue === "delete") {
            deleted = true
            handle.update()
          }
        }}
      >
        <button disabled={deleted} mix={alertDialog.trigger()}>
          Delete project
        </button>
        {/* An alert dialog doesn't close on a press outside: only on its buttons, and on Escape. */}
        <dialog mix={alertDialog.content()}>
          <h2 mix={alertDialog.title()}>Delete “Website redesign”?</h2>
          <p mix={alertDialog.description()}>Its 24 files and their history go with it. This can't be undone.</p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <button mix={alertDialog.close()}>Cancel</button>
            <button data-variant="destructive" mix={alertDialog.close({ value: "delete" })}>
              Delete
            </button>
          </div>
        </dialog>
      </alertDialog.Context>
      <p style={{ margin: 0 }} aria-live="polite">
        {deleted ? "The project was deleted." : "The project is still here."}
      </p>
    </div>
  )
})
