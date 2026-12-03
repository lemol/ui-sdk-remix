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
    <div class="alert-demo">
      <AlertDialog>
        <AlertDialogTrigger class="alert-trigger" disabled={deleted}>
          Delete project
        </AlertDialogTrigger>
        <AlertDialogBackdrop class="alert-backdrop" />
        <AlertDialogContent class="alert-content">
          <AlertDialogTitle class="alert-title">Delete “Website redesign”?</AlertDialogTitle>
          <AlertDialogDescription class="alert-description">
            Its 24 files and their history go with it. This can't be undone.
          </AlertDialogDescription>
          <div class="alert-actions">
            <AlertDialogClose class="alert-button">Cancel</AlertDialogClose>
            <AlertDialogClose
              class="alert-button alert-destructive"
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
      <p class="alert-status" aria-live="polite">
        {deleted ? "The project was deleted." : "The project is still here."}
      </p>
    </div>
  )
})
