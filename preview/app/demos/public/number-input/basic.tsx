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
    <Field name="guests">
      <NumberInput defaultValue={2} min={1} max={12}>
        <NumberInputScrubArea>
          <FieldLabel>Guests</FieldLabel>
        </NumberInputScrubArea>
        <NumberInputGroup>
          <NumberInputDecrement aria-label="Fewer guests" />
          <NumberInputControl />
          <NumberInputIncrement aria-label="More guests" />
        </NumberInputGroup>
      </NumberInput>
      <FieldDescription>
        Up to 12. Drag the label sideways to change it.
      </FieldDescription>
    </Field>
  )
})
