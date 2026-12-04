import { clientEntry, type Handle } from "remix/component"
import { timeInput } from "ui-sdk-remix/time-input"

/**
 * The segments, read from the nearest time input: an `input` for each one you
 * type in, and a `span` for the text between them. Each segment's `key` is
 * its `id`, which tells the parts apart.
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

export const TimeInputFormats = clientEntry(import.meta.url, function TimeInputFormats() {
  return () => (
    <dl style={{ display: "grid", gridTemplateColumns: "auto auto", alignItems: "center", gap: "0.75rem 1.5rem", margin: 0 }}>
      <div style={{ display: "contents" }}>
        <dt>24-hour clock</dt>
        <dd style={{ margin: 0 }}>
          <timeInput.Context locale="en-US" hourCycle={24} defaultValue="18:45">
            <div mix={timeInput.root()} aria-label="Departure">
              <Segments />
            </div>
          </timeInput.Context>
        </dd>
      </div>
      <div style={{ display: "contents" }}>
        <dt>With seconds</dt>
        <dd style={{ margin: 0 }}>
          <timeInput.Context locale="en-US" granularity="second" defaultValue="14:05:30">
            <div mix={timeInput.root()} aria-label="Lap time">
              <Segments />
            </div>
          </timeInput.Context>
        </dd>
      </div>
      <div style={{ display: "contents" }}>
        <dt>German locale</dt>
        <dd style={{ margin: 0 }}>
          <timeInput.Context locale="de-DE" defaultValue="07:15">
            <div mix={timeInput.root()} aria-label="Abfahrt">
              <Segments />
            </div>
          </timeInput.Context>
        </dd>
      </div>
    </dl>
  )
})
