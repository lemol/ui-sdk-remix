import { clientEntry, on, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button/native"
import { dialog } from "ui-sdk-remix/dialog/native"
import { field } from "ui-sdk-remix/field/native"
import { input } from "ui-sdk-remix/input/native"

/** A labelled text field: the field's control mixin, then the input's own. */
function TextField(handle: Handle<{ label: string; name: string; defaultValue: string; required?: boolean }>) {
  return () => {
    const { label, name, defaultValue, required } = handle.props
    return (
      <field.Context>
        <div mix={field.root()}>
          <label mix={field.label()}>{label}</label>
          <input.Context defaultValue={defaultValue}>
            <input name={name} required={required} mix={[field.control(), input.root()]} />
          </input.Context>
        </div>
      </field.Context>
    )
  }
}

export const NativeDialogDemo = clientEntry(import.meta.url, function NativeDialogDemo(handle: Handle) {
  let name = "Ada Lovelace"

  return () => (
    <dialog.Context>
      {/* The trigger opens the <dialog> through `commandfor`, before the page hydrates too. */}
      <button mix={dialog.trigger()}>Edit profile</button>
      <dialog mix={dialog.content()}>
        <h2 mix={dialog.title()}>Edit profile</h2>
        <p mix={dialog.description()}>Changes show on your public page.</p>
        {/* A form with method="dialog" closes its dialog as it submits, once its fields are valid. */}
        <form
          method="dialog"
          style={{ display: "contents" }}
          mix={on("submit", (event) => {
            name = String(new FormData(event.currentTarget).get("name"))
            handle.update()
          })}
        >
          <TextField label="Name" name="name" defaultValue={name} required />
          <TextField label="Username" name="username" defaultValue="@ada" />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <button mix={dialog.close()}>Cancel</button>
            <button.Context>
              <button type="submit" mix={button.root()} data-variant="solid">
                Save
              </button>
            </button.Context>
          </div>
        </form>
      </dialog>
    </dialog.Context>
  )
})
