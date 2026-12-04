import { clientEntry, css, on, type Handle } from "remix/component"
import { dateInput } from "ui-sdk-remix/date-input"

const hint = css({ margin: 0, color: "var(--ui-muted-foreground)", "[data-invalid] + &": { color: "var(--ui-destructive)" } })

/**
 * The segments, read from the nearest date input: an `input` for each
 * one you type in, and a `span` for the text between them. Each segment's
 * `key` is its `id`, which tells the parts apart.
 */
function Segments(handle: Handle) {
  return () =>
    dateInput
      .read(handle)
      .slotState("root")
      .segments.map((segment) =>
        segment.editable ? (
          <input key={segment.key} mix={dateInput.segment({ segment, id: segment.key })} />
        ) : (
          <span key={segment.key} mix={dateInput.segment({ segment, id: segment.key })}>
            {segment.text}
          </span>
        ),
      )
}

export const DateInputMixins = clientEntry(import.meta.url, function DateInputMixins(handle: Handle) {
  let last = "none yet"
  let submitted = ""

  return () => (
    <form
      style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "0.5rem" }}
      mix={on("submit", (event) => {
        event.preventDefault()
        submitted = String(new FormData(event.currentTarget).get("departure") ?? "")
        handle.update()
      })}
    >
      <span id="departure-label">Departure</span>
      <dateInput.Context
        name="departure"
        locale="en-GB"
        granularity="minute"
        min="2026-01-01T00:00"
        defaultValue="2026-03-14T07:45"
      >
        <div
          aria-labelledby="departure-label"
          mix={[
            dateInput.root(),
            dateInput.onValueChange((event) => {
              last = `${event.value ?? "null"}, by ${event.reason}`
              handle.update()
            }),
          ]}
        >
          <Segments />
          <input mix={dateInput.hiddenInput()} />
        </div>
        <p mix={hint}>
          <small>From 1 January 2026.</small>
        </p>
      </dateInput.Context>
      <button type="submit">Book</button>
      <p style={{ margin: 0 }}>
        <small>Last change: {last}</small>
        <br />
        <small>Submitted: {submitted ? <code>{submitted}</code> : "nothing yet"}</small>
      </p>
    </form>
  )
})
