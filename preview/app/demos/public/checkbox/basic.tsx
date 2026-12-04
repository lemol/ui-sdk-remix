import { clientEntry } from "remix/component"
import { Checkbox, CheckboxIndicator } from "ui-sdk-remix/checkbox"
import { Field, FieldDescription, FieldLabel } from "ui-sdk-remix/field"

export const CheckboxDemo = clientEntry(import.meta.url, function CheckboxDemo() {
  return () => (
    <Field name="terms">
      <div style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem" }}>
        <Checkbox defaultChecked>
          <CheckboxIndicator />
        </Checkbox>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <FieldLabel>Accept terms and conditions</FieldLabel>
          <FieldDescription>You agree to our terms of service and privacy policy.</FieldDescription>
        </div>
      </div>
    </Field>
  )
})
