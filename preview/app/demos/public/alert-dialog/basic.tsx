import { clientEntry, type Handle } from "remix/component"
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "ui-sdk-remix/alert-dialog"

export const AlertDialogDemo = clientEntry(import.meta.url, function AlertDialogDemo(handle: Handle) {
  let deleted = false

  return () => (
    <div style={{ display: "grid", justifyItems: "center", gap: "1rem" }}>
      <AlertDialog>
        <AlertDialogTrigger disabled={deleted}>Delete project</AlertDialogTrigger>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogTitle>Delete “Website redesign”?</AlertDialogTitle>
          <AlertDialogDescription>Its 24 files and their history go with it. This can't be undone.</AlertDialogDescription>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <AlertDialogClose>Cancel</AlertDialogClose>
            <AlertDialogClose
              data-variant="destructive"
              action={() => {
                deleted = true
                handle.update()
              }}
            >
              Delete
            </AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
      <p style={{ margin: 0 }} aria-live="polite">
        {deleted ? "The project was deleted." : "The project is still here."}
      </p>
    </div>
  )
})
