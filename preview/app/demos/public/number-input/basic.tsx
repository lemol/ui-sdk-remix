import { clientEntry } from "remix/component"
import { Field, FieldDescription, FieldLabel } from "ui-sdk-remix/field"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
} from "ui-sdk-remix/number-input"

export const NumberInputDemo = clientEntry(import.meta.url, function NumberInputDemo() {
  return () => (
    <Field class="number-field" name="guests">
      <NumberInput class="number-input" defaultValue={2} min={1} max={12}>
        <NumberInputScrubArea class="number-input-scrub">
          <FieldLabel class="number-input-label">Guests</FieldLabel>
        </NumberInputScrubArea>
        <NumberInputGroup class="number-input-group">
          <NumberInputDecrement class="number-input-button" aria-label="Fewer guests">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8h9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </NumberInputDecrement>
          <NumberInputControl class="number-input-control" />
          <NumberInputIncrement class="number-input-button" aria-label="More guests">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8h9M8 3.5v9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </NumberInputIncrement>
        </NumberInputGroup>
      </NumberInput>
      <FieldDescription class="number-input-description">
        Up to 12. Drag the label sideways to change it.
      </FieldDescription>
    </Field>
  )
})
