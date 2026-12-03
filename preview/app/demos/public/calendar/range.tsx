import { clientEntry, type Handle } from "remix/component"
import { Calendar, CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious } from "ui-sdk-remix/calendar"

export const CalendarRange = clientEntry(import.meta.url, function CalendarRange(handle: Handle) {
  let range: string[] = []

  return () => (
    <div class="calendar-demo">
      <Calendar
        class="calendar"
        aria-label="Trip dates"
        mode="range"
        months={2}
        locale="en-US"
        onValueChange={(value) => {
          range = (value as string[] | null) ?? []
          handle.update()
        }}
      >
        <div class="calendar-header">
          <CalendarPrevious class="calendar-step" aria-label="Previous months">
            ‹
          </CalendarPrevious>
          <CalendarHeading class="calendar-heading" />
          <CalendarNext class="calendar-step" aria-label="Next months">
            ›
          </CalendarNext>
        </div>
        <div class="calendar-months">
          <CalendarGrid class="calendar-grid" offset={0} />
          <CalendarGrid class="calendar-grid" offset={1} />
        </div>
      </Calendar>
      <p class="calendar-output" aria-live="polite">
        {range.length === 2 ? `From ${range[0]} to ${range[1]}` : "Pick the first and last day of your trip."}
      </p>
    </div>
  )
})
