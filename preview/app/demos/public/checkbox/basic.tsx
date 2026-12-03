import { clientEntry } from "remix/component"
import { Checkbox, CheckboxIndicator } from "ui-sdk-remix/checkbox"
import { Field, FieldDescription, FieldLabel } from "ui-sdk-remix/field"

export const CheckboxDemo = clientEntry(import.meta.url, function CheckboxDemo() {
  return () => (
    <Field name="terms" class="checkbox-field">
      <Checkbox class="checkbox" defaultChecked>
        <CheckboxIndicator class="checkbox-indicator">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m3.5 8.5 3 3 6-7" />
          </svg>
        </CheckboxIndicator>
      </Checkbox>
      <div class="checkbox-text">
        <FieldLabel class="checkbox-label">Accept terms and conditions</FieldLabel>
        <FieldDescription class="checkbox-description">
          You agree to our terms of service and privacy policy.
        </FieldDescription>
      </div>
    </Field>
  )
})
