import { clientEntry } from "remix/component"
import { TimeInput } from "ui-sdk-remix/time-input"

export const TimeInputFormats = clientEntry(import.meta.url, function TimeInputFormats() {
  return () => (
    <dl class="time-formats">
      <div>
        <dt>24-hour clock</dt>
        <dd>
          <TimeInput class="time-input" locale="en-US" hourCycle={24} defaultValue="18:45" aria-label="Departure" />
        </dd>
      </div>
      <div>
        <dt>With seconds</dt>
        <dd>
          <TimeInput class="time-input" locale="en-US" granularity="second" defaultValue="14:05:30" aria-label="Lap time" />
        </dd>
      </div>
      <div>
        <dt>German locale</dt>
        <dd>
          <TimeInput class="time-input" locale="de-DE" defaultValue="07:15" aria-label="Abfahrt" />
        </dd>
      </div>
    </dl>
  )
})
