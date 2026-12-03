import { clientEntry, type Handle } from "remix/component"
import { Calendar, CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious } from "ui-sdk-remix/calendar"

const chevron = (direction: "left" | "right") => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d={direction === "left" ? "m10 4-4 4 4 4" : "m6 4 4 4-4 4"} fill="none" stroke="currentColor" stroke-width="1.5" />
  </svg>
)

const format = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })

export const CalendarDemo = clientEntry(import.meta.url, function CalendarDemo(handle: Handle) {
  let picked: string | null = null

  return () => (
    <div class="calendar-demo">
      <Calendar
        class="calendar"
        aria-label="Appointment date"
        locale="en-US"
        onValueChange={(value) => {
          picked = value as string | null
          handle.update()
        }}
      >
        <div class="calendar-header">
          <CalendarPrevious class="calendar-step">{chevron("left")}</CalendarPrevious>
          <CalendarHeading class="calendar-heading" />
          <CalendarNext class="calendar-step">{chevron("right")}</CalendarNext>
        </div>
        <CalendarGrid class="calendar-grid" />
      </Calendar>
      <p class="calendar-output" aria-live="polite">
        {picked ? `Appointment on ${format(picked)}` : "Pick a day for your appointment."}
      </p>
    </div>
  )
})
