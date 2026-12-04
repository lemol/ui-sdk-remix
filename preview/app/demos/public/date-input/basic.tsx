import { clientEntry, type Handle } from "remix/component"
import { DateInput } from "ui-sdk-remix/date-input"
import { Field, FieldDescription, FieldLabel } from "ui-sdk-remix/field"

export const DateInputDemo = clientEntry(import.meta.url, function DateInputDemo(handle: Handle) {
  let value: string | null = "1990-06-15"

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <Field name="birthday">
        <FieldLabel>Date of birth</FieldLabel>
        <DateInput
          locale="en-US"
          max="2025-12-31"
          defaultValue="1990-06-15"
          onValueChange={(next) => {
            value = next
            handle.update()
          }}
        />
        <FieldDescription>Type it, or use the arrow keys on each part.</FieldDescription>
      </Field>
      <output>
        Value: <code>{value ?? "null"}</code>
      </output>
    </div>
  )
})
