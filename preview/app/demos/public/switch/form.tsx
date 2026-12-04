import { clientEntry, on, type Handle } from "remix/component"
import { Button } from "ui-sdk-remix/button"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { Switch, SwitchThumb } from "ui-sdk-remix/switch"

const row = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" } as const

export const SwitchForm = clientEntry(import.meta.url, function SwitchForm(handle: Handle) {
  let submitted = ""
  return () => (
    <form
      style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "min(100%, 20rem)" }}
      mix={on("submit", (event) => {
        event.preventDefault()
        submitted = new URLSearchParams(new FormData(event.currentTarget) as never).toString() || "(nothing)"
        handle.update()
      })}
    >
      <Field name="newsletter">
        <div style={row}>
          <FieldLabel>Email me product news</FieldLabel>
          <Switch>
            <SwitchThumb />
          </Switch>
        </div>
      </Field>
      <Field name="digest">
        <div style={row}>
          <FieldLabel>Weekly digest</FieldLabel>
          <Switch defaultChecked value="weekly">
            <SwitchThumb />
          </Switch>
        </div>
      </Field>
      <div style={{ ...row, justifyContent: "flex-start" }}>
        <Button type="submit" data-variant="solid">
          Save
        </Button>
        <output>{submitted}</output>
      </div>
    </form>
  )
})
