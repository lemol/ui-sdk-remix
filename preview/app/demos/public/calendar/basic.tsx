import { clientEntry, type Handle } from "remix/component"
import { Calendar, CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious } from "ui-sdk-remix/calendar"

const chevron = (direction: "left" | "right") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
    <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </svg>
)

const format = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })

export const CalendarDemo = clientEntry(import.meta.url, function CalendarDemo(handle: Handle) {
  let picked: string | null = null

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
      <Calendar
        aria-label="Appointment date"
        locale="en-US"
        onValueChange={(value) => {
          picked = value as string | null
          handle.update()
        }}
      >
        <CalendarPrevious>{chevron("left")}</CalendarPrevious>
        <CalendarHeading />
        <CalendarNext>{chevron("right")}</CalendarNext>
        <CalendarGrid />
      </Calendar>
      <p aria-live="polite" style={{ margin: 0 }}>
        {picked ? `Appointment on ${format(picked)}` : "Pick a day for your appointment."}
      </p>
    </div>
  )
})
