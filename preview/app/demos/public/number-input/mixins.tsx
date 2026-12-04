import { clientEntry, on, type Handle } from "remix/component"
import { numberInput } from "ui-sdk-remix/number-input"

const price = 24
const euros = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" })

export const NumberInputMixins = clientEntry(import.meta.url, function NumberInputMixins(handle: Handle) {
  let tickets = 2
  let ordered: string | null = null

  return () => (
    <form
      style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
      mix={on("submit", (event) => {
        event.preventDefault()
        ordered = String(new FormData(event.currentTarget).get("tickets"))
        handle.update()
      })}
    >
      <numberInput.Context name="tickets" defaultValue={2} min={1} max={8}>
        <div
          mix={[
            numberInput.root(),
            numberInput.onValueChange((event) => {
              tickets = event.value ?? 0
              handle.update()
            }),
          ]}
        >
          <label for="number-input-mixins-tickets" mix={numberInput.scrubArea()}>
            Tickets
          </label>
          <div mix={numberInput.group()}>
            <button mix={numberInput.decrement()} aria-label="One ticket fewer" />
            <input id="number-input-mixins-tickets" mix={numberInput.control()} />
            <button mix={numberInput.increment()} aria-label="One ticket more" />
          </div>
          <input mix={numberInput.hiddenInput()} />
        </div>
      </numberInput.Context>
      <p style={{ margin: 0 }}>
        Total: <strong>{euros.format(tickets * price)}</strong>
      </p>
      <button type="submit" data-slot="button" data-variant="solid" style={{ alignSelf: "flex-start" }}>
        Book
      </button>
      {ordered && (
        <p role="status" style={{ margin: 0 }}>
          The form sent tickets={ordered}.
        </p>
      )}
    </form>
  )
})
