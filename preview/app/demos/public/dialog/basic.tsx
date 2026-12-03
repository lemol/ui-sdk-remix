import { clientEntry, on, type Handle } from "remix/component"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "ui-sdk-remix/dialog"

export const DialogDemo = clientEntry(import.meta.url, function DialogDemo(handle: Handle) {
  let open = false
  let name = "Ada Lovelace"

  return () => (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        open = next
        handle.update()
      }}
    >
      <DialogTrigger class="dialog-trigger">Edit profile</DialogTrigger>
      <DialogBackdrop class="dialog-backdrop" />
      <DialogContent class="dialog-content">
        <DialogTitle class="dialog-title">Edit profile</DialogTitle>
        <DialogDescription class="dialog-description">Changes show on your public page.</DialogDescription>
        <form
          class="dialog-form"
          mix={on("submit", (event) => {
            event.preventDefault()
            name = String(new FormData(event.currentTarget).get("name"))
            open = false
            handle.update()
          })}
        >
          <label class="dialog-field">
            Name
            <input name="name" defaultValue={name} required />
          </label>
          <label class="dialog-field">
            Username
            <input name="username" defaultValue="@ada" />
          </label>
          <div class="dialog-actions">
            <DialogClose class="dialog-button">Cancel</DialogClose>
            <button type="submit" class="dialog-button dialog-primary">
              Save
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
})
