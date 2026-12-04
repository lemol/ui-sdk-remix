import { clientEntry, on, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"
import { dialog } from "ui-sdk-remix/dialog"
import { field } from "ui-sdk-remix/field"
import { input } from "ui-sdk-remix/input"

/** A labelled text field: the field's control mixin, then the input's own. */
function TextField(handle: Handle<{ label: string; name: string; defaultValue: string; required?: boolean }>) {
  return () => {
    const { label, name, defaultValue, required } = handle.props
    return (
      <field.Context>
        <div mix={field.root()}>
          <label mix={field.label()}>{label}</label>
          <input.Context>
            <input name={name} defaultValue={defaultValue} required={required} mix={[field.control(), input.root()]} />
          </input.Context>
        </div>
      </field.Context>
    )
  }
}

export const DialogDemo = clientEntry(import.meta.url, function DialogDemo(handle: Handle) {
  let open = false
  let name = "Ada Lovelace"

  return () => (
    <dialog.Context
      open={open}
      onOpenChange={(next) => {
        open = next
        handle.update()
      }}
    >
      <button mix={dialog.trigger()}>Edit profile</button>
      <div mix={dialog.backdrop()} />
      <div mix={dialog.content()}>
        <h2 mix={dialog.title()}>Edit profile</h2>
        <p mix={dialog.description()}>Changes show on your public page.</p>
        <form
          style={{ display: "contents" }}
          mix={on("submit", (event) => {
            event.preventDefault()
            name = String(new FormData(event.currentTarget).get("name"))
            open = false
            handle.update()
          })}
        >
          <TextField label="Name" name="name" defaultValue={name} required />
          <TextField label="Username" name="username" defaultValue="@ada" />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <button mix={dialog.close()}>Cancel</button>
            <button.Context type="submit">
              <button mix={button.root()} data-variant="solid">
                Save
              </button>
            </button.Context>
          </div>
        </form>
      </div>
    </dialog.Context>
  )
})
