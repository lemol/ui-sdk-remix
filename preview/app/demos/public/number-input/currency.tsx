import { clientEntry, type Handle } from "remix/component"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "ui-sdk-remix/number-input"

export const NumberInputCurrency = clientEntry(import.meta.url, function NumberInputCurrency(handle: Handle) {
  let price: number | null = 19.5

  return () => (
    <div class="number-stack">
      <Field class="number-field" name="price">
        <FieldLabel class="number-input-label">Price</FieldLabel>
        <NumberInput
          class="number-input"
          value={price}
          onValueChange={(value) => {
            price = value
            handle.update()
          }}
          min={0}
          step={0.5}
          locale="de-DE"
          format={{ style: "currency", currency: "EUR" }}
        >
          <NumberInputGroup class="number-input-group">
            <NumberInputDecrement class="number-input-button" aria-label="Lower the price">
              −
            </NumberInputDecrement>
            <NumberInputControl class="number-input-control number-input-wide" />
            <NumberInputIncrement class="number-input-button" aria-label="Raise the price">
              +
            </NumberInputIncrement>
          </NumberInputGroup>
        </NumberInput>
      </Field>
      <p class="number-input-description">
        Value: <code>{price === null ? "null" : String(price)}</code>
      </p>
    </div>
  )
})
