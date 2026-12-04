import { clientEntry, type Handle } from "remix/component"
import { Calendar, CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious } from "ui-sdk-remix/calendar"

const chevron = (direction: "left" | "right") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
    <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </svg>
)

export const CalendarRange = clientEntry(import.meta.url, function CalendarRange(handle: Handle) {
  let range: string[] = []

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
      <Calendar
        aria-label="Trip dates"
        mode="range"
        months={2}
        locale="en-US"
        onValueChange={(value) => {
          range = (value as string[] | null) ?? []
          handle.update()
        }}
      >
        <CalendarPrevious aria-label="Previous months">{chevron("left")}</CalendarPrevious>
        <CalendarHeading />
        <CalendarNext aria-label="Next months">{chevron("right")}</CalendarNext>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "1.25rem" }}>
          <CalendarGrid offset={0} />
          <CalendarGrid offset={1} />
        </div>
      </Calendar>
      <p aria-live="polite" style={{ margin: 0 }}>
        {range.length === 2 ? `From ${range[0]} to ${range[1]}` : "Pick the first and last day of your trip."}
      </p>
    </div>
  )
})
