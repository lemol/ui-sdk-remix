import { clientEntry, on, type Handle } from "remix/component"
import { field } from "ui-sdk-remix/field/native"
import { numberInput } from "ui-sdk-remix/number-input/native"

const min = 1
const max = 12

/** Steps the input beside the button, the way its own arrows do, and says so with an `input` event. */
const step = (by: 1 | -1) =>
  on<HTMLButtonElement>("click", (event) => {
    const control = event.currentTarget.parentElement!.querySelector("input")!
    if (by > 0) control.stepUp()
    else control.stepDown()
    control.dispatchEvent(new Event("input", { bubbles: true }))
  })

export const NativeNumberInputDemo = clientEntry(import.meta.url, function NativeNumberInputDemo(handle: Handle) {
  let guests: number | null = 2

  return () => (
    <field.Context>
      <div mix={field.root()}>
        <label mix={field.label()}>Guests</label>
        <div class="number-stepper" role="group">
          <button type="button" aria-label="Fewer guests" tabIndex={-1} disabled={guests !== null && guests <= min} mix={step(-1)} />
          <numberInput.Context value={guests}>
            {/* The browser keeps the value a number within min and max, and steps it with the arrow keys. */}
            <input
              name="guests"
              min={min}
              max={max}
              mix={[
                field.control(),
                numberInput.root(),
                numberInput.onValueChange((event) => {
                  guests = event.value
                  handle.update()
                }),
              ]}
            />
          </numberInput.Context>
          <button type="button" aria-label="More guests" tabIndex={-1} disabled={guests !== null && guests >= max} mix={step(1)} />
        </div>
        <p mix={field.description()}>Up to 12. The arrow keys change it too.</p>
      </div>
    </field.Context>
  )
})
