import { clientEntry, type Handle } from "remix/component"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { TimeInput } from "ui-sdk-remix/time-input"

export const TimeInputDemo = clientEntry(import.meta.url, function TimeInputDemo(handle: Handle) {
  let value: string | null = "09:30"

  return () => (
    <div class="time-field">
      <Field name="alarm">
        <FieldLabel class="time-label">Wake-up alarm</FieldLabel>
        <TimeInput
          class="time-input"
          locale="en-US"
          defaultValue="09:30"
          onValueChange={(next) => {
            value = next
            handle.update()
          }}
        />
      </Field>
      <output class="time-value">
        Value: <code>{value ?? "null"}</code>
      </output>
    </div>
  )
})
