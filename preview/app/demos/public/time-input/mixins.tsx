import { clientEntry, css, type Handle } from "remix/component"
import { timeInput } from "ui-sdk-remix/time-input"

const row = css({ display: "flex", alignItems: "center", gap: "0.5rem" })

/**
 * The segments, read from the nearest time input: an `input` for each
 * one you type in, and a `span` for the text between them. Each segment's
 * `key` is its `id`, which tells the parts apart.
 */
function Segments(handle: Handle) {
  return () =>
    timeInput
      .read(handle)
      .slotState("root")
      .segments.map((segment) =>
        segment.editable ? (
          <input key={segment.key} mix={timeInput.segment({ segment, id: segment.key })} />
        ) : (
          <span key={segment.key} mix={timeInput.segment({ segment, id: segment.key })}>
            {segment.text}
          </span>
        ),
      )
}

const minutes = (time: string | null) => {
  if (!time) {
    return null
  }
  const [hours = 0, mins = 0] = time.split(":").map(Number)
  return hours * 60 + mins
}

export const TimeInputMixins = clientEntry(import.meta.url, function TimeInputMixins(handle: Handle) {
  const hours = { opens: "09:00" as string | null, closes: "17:30" as string | null }

  const open = () => {
    const from = minutes(hours.opens)
    const to = minutes(hours.closes)
    if (from === null || to === null) {
      return "Fill in both times."
    }
    if (to <= from) {
      return "The shop closes before it opens."
    }
    const length = to - from
    return `Open ${Math.floor(length / 60)} h ${String(length % 60).padStart(2, "0")} min a day.`
  }

  const field = (key: keyof typeof hours, label: string) => (
    <timeInput.Context name={key} locale="en-US" defaultValue={hours[key] ?? undefined}>
      <div mix={row}>
        <span id={`hours-${key}`} style={{ width: "4rem" }}>
          {label}
        </span>
        <div
          aria-labelledby={`hours-${key}`}
          mix={[
            timeInput.root(),
            timeInput.onValueChange((event) => {
              hours[key] = event.value
              handle.update()
            }),
          ]}
        >
          <Segments />
          <input mix={timeInput.hiddenInput()} />
        </div>
      </div>
    </timeInput.Context>
  )

  return () => (
    <fieldset style={{ display: "flex", flexDirection: "column", gap: "0.5rem", border: 0, padding: 0, margin: 0 }}>
      <legend style={{ marginBottom: "0.5rem", fontWeight: 600 }}>Opening hours</legend>
      {field("opens", "Opens")}
      {field("closes", "Closes")}
      <p aria-live="polite" style={{ margin: 0 }}>
        <small>{open()}</small>
      </p>
    </fieldset>
  )
})
