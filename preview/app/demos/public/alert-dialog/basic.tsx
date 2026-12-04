import { clientEntry, type Handle } from "remix/component"
import { alertDialog } from "ui-sdk-remix/alert-dialog"

export const AlertDialogDemo = clientEntry(import.meta.url, function AlertDialogDemo(handle: Handle) {
  let deleted = false

  return () => (
    <div style={{ display: "grid", justifyItems: "center", gap: "1rem" }}>
      <alertDialog.Context>
        <button mix={alertDialog.trigger({ disabled: deleted })}>Delete project</button>
        <div mix={alertDialog.backdrop()} />
        <div mix={alertDialog.content()}>
          <h2 mix={alertDialog.title()}>Delete “Website redesign”?</h2>
          <p mix={alertDialog.description()}>Its 24 files and their history go with it. This can't be undone.</p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <button mix={alertDialog.close()}>Cancel</button>
            <button
              data-variant="destructive"
              mix={alertDialog.close({
                action: () => {
                  deleted = true
                  handle.update()
                },
              })}
            >
              Delete
            </button>
          </div>
        </div>
      </alertDialog.Context>
      <p style={{ margin: 0 }} aria-live="polite">
        {deleted ? "The project was deleted." : "The project is still here."}
      </p>
    </div>
  )
})
