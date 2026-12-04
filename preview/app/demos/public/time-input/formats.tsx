import { clientEntry } from "remix/component"
import { TimeInput } from "ui-sdk-remix/time-input"

export const TimeInputFormats = clientEntry(import.meta.url, function TimeInputFormats() {
  return () => (
    <dl style={{ display: "grid", gridTemplateColumns: "auto auto", alignItems: "center", gap: "0.75rem 1.5rem", margin: 0 }}>
      <div style={{ display: "contents" }}>
        <dt>24-hour clock</dt>
        <dd style={{ margin: 0 }}>
          <TimeInput locale="en-US" hourCycle={24} defaultValue="18:45" aria-label="Departure" />
        </dd>
      </div>
      <div style={{ display: "contents" }}>
        <dt>With seconds</dt>
        <dd style={{ margin: 0 }}>
          <TimeInput locale="en-US" granularity="second" defaultValue="14:05:30" aria-label="Lap time" />
        </dd>
      </div>
      <div style={{ display: "contents" }}>
        <dt>German locale</dt>
        <dd style={{ margin: 0 }}>
          <TimeInput locale="de-DE" defaultValue="07:15" aria-label="Abfahrt" />
        </dd>
      </div>
    </dl>
  )
})
