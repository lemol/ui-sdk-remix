import { clientEntry, on, type Handle } from "remix/component"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { Switch, SwitchThumb } from "ui-sdk-remix/switch"

export const SwitchForm = clientEntry(import.meta.url, function SwitchForm(handle: Handle) {
  let submitted = ""
  return () => (
    <form
      class="switch-form"
      mix={on("submit", (event) => {
        event.preventDefault()
        submitted = new URLSearchParams(new FormData(event.currentTarget) as never).toString() || "(nothing)"
        handle.update()
      })}
    >
      <Field name="newsletter" class="switch-field switch-field-compact">
        <FieldLabel class="switch-label">Email me product news</FieldLabel>
        <Switch class="switch">
          <SwitchThumb class="switch-thumb" />
        </Switch>
      </Field>
      <Field name="digest" class="switch-field switch-field-compact">
        <FieldLabel class="switch-label">Weekly digest</FieldLabel>
        <Switch class="switch" defaultChecked value="weekly">
          <SwitchThumb class="switch-thumb" />
        </Switch>
      </Field>
      <div class="switch-actions">
        <button type="submit" class="switch-button">
          Save
        </button>
        <output class="switch-output">{submitted}</output>
      </div>
    </form>
  )
})
