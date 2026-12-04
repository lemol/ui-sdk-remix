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
    <div>
      <Field name="price">
        <FieldLabel>Price</FieldLabel>
        <NumberInput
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
          <NumberInputGroup>
            <NumberInputDecrement aria-label="Lower the price" />
            <NumberInputControl />
            <NumberInputIncrement aria-label="Raise the price" />
          </NumberInputGroup>
        </NumberInput>
      </Field>
      <p>
        Value: <code>{price === null ? "null" : String(price)}</code>
      </p>
    </div>
  )
})
