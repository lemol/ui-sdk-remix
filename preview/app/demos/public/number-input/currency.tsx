import { clientEntry, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { numberInput } from "ui-sdk-remix/number-input"

export const NumberInputCurrency = clientEntry(import.meta.url, function NumberInputCurrency(handle: Handle) {
  let price: number | null = 19.5

  return () => (
    <div>
      <field.Context name="price">
        <div mix={field.root()}>
          <label mix={field.label()}>Price</label>
          <numberInput.Context
            name="price"
            value={price}
            min={0}
            step={0.5}
            locale="de-DE"
            format={{ style: "currency", currency: "EUR" }}
            controlId="number-input-price"
          >
            <div
              mix={[
                numberInput.root(),
                numberInput.onValueChange((event) => {
                  price = event.value
                  handle.update()
                }),
              ]}
            >
              <div mix={numberInput.group()}>
                <button aria-label="Lower the price" mix={numberInput.decrement()} />
                <input id="number-input-price" mix={[field.control(), numberInput.control()]} />
                <button aria-label="Raise the price" mix={numberInput.increment()} />
              </div>
              <input mix={numberInput.hiddenInput()} />
            </div>
          </numberInput.Context>
        </div>
      </field.Context>
      <p>
        Value: <code>{price === null ? "null" : String(price)}</code>
      </p>
    </div>
  )
})
