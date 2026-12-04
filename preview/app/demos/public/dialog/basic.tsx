import { clientEntry, on, type Handle } from "remix/component"
import { Button } from "ui-sdk-remix/button"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "ui-sdk-remix/dialog"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { Input } from "ui-sdk-remix/input"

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
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogBackdrop />
      <DialogContent>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Changes show on your public page.</DialogDescription>
        <form
          style={{ display: "contents" }}
          mix={on("submit", (event) => {
            event.preventDefault()
            name = String(new FormData(event.currentTarget).get("name"))
            open = false
            handle.update()
          })}
        >
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input name="name" defaultValue={name} required />
          </Field>
          <Field>
            <FieldLabel>Username</FieldLabel>
            <Input name="username" defaultValue="@ada" />
          </Field>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <DialogClose>Cancel</DialogClose>
            <Button type="submit" data-variant="solid">
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
})
