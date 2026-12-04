import { clientEntry } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { numberInput } from "ui-sdk-remix/number-input"

export const NumberInputDemo = clientEntry(import.meta.url, function NumberInputDemo() {
  return () => (
    <field.Context name="guests">
      <div mix={field.root()}>
        <numberInput.Context name="guests" defaultValue={2} min={1} max={12} controlId="number-input-guests">
          <div mix={numberInput.root()}>
            <span mix={numberInput.scrubArea()}>
              <label mix={field.label()}>Guests</label>
            </span>
            <div mix={numberInput.group()}>
              <button aria-label="Fewer guests" mix={numberInput.decrement()} />
              <input id="number-input-guests" mix={[field.control(), numberInput.control()]} />
              <button aria-label="More guests" mix={numberInput.increment()} />
            </div>
            <input mix={numberInput.hiddenInput()} />
          </div>
        </numberInput.Context>
        <p mix={field.description()}>Up to 12. Drag the label sideways to change it.</p>
      </div>
    </field.Context>
  )
})
