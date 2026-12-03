import { clientEntry, type Handle } from "remix/component"
import { DateInput } from "ui-sdk-remix/date-input"
import { Field, FieldDescription, FieldLabel } from "ui-sdk-remix/field"

export const DateInputDemo = clientEntry(import.meta.url, function DateInputDemo(handle: Handle) {
  let value: string | null = "1990-06-15"

  return () => (
    <div class="date-field">
      <Field name="birthday">
        <FieldLabel class="date-label">Date of birth</FieldLabel>
        <DateInput
          class="date-input"
          locale="en-US"
          max="2025-12-31"
          defaultValue="1990-06-15"
          onValueChange={(next) => {
            value = next
            handle.update()
          }}
        />
        <FieldDescription class="date-description">Type it, or use the arrow keys on each part.</FieldDescription>
      </Field>
      <output class="date-value">
        Value: <code>{value ?? "null"}</code>
      </output>
    </div>
  )
})
