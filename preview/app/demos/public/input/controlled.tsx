import { clientEntry, type Handle } from "remix/component"
import { Field, FieldDescription, FieldLabel } from "ui-sdk-remix/field"
import { Input } from "ui-sdk-remix/input"

const limit = 24

export const InputControlled = clientEntry(import.meta.url, function InputControlled(handle: Handle) {
  let username = "ada"
  return () => (
    <Field name="username" class="input-field">
      <FieldLabel class="input-label">Username</FieldLabel>
      <Input
        class="input input-standalone"
        value={username}
        onValueChange={(next) => {
          // Lowercase letters, digits and dashes only.
          username = next.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, limit)
          handle.update()
        }}
      />
      <FieldDescription class="input-description">
        ui-sdk.dev/@{username || "…"} · {username.length}/{limit}
      </FieldDescription>
    </Field>
  )
})
