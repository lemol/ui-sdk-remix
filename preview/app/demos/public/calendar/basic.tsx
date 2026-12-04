import { clientEntry, type Handle } from "remix/component"
import { calendar } from "ui-sdk-remix/calendar"

const chevron = (direction: "left" | "right") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
    <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </svg>
)

const format = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })

/** The month shown, read from the nearest calendar. */
function HeadingText(handle: Handle) {
  return () => calendar.read(handle).slotState("heading").label
}

/** The month's weekdays and weeks, read from the nearest calendar's grid. */
function Month(handle: Handle) {
  return () => {
    const view = calendar.read(handle)
    const grid = view.slotState("grid", { offset: 0 })
    return (
      <>
        <thead>
          <tr mix={calendar.weekdays()}>
            {grid.weekdays.map((weekday, index) => (
              <th key={weekday} scope="col" mix={calendar.weekday({ index })}>
                {view.slotState("weekday", { index }).label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.weeks.map((week, index) => (
            <tr key={week[0]!.date} mix={calendar.week({ id: String(index) })}>
              {week.map((cell) =>
                cell.hidden ? (
                  <td key={cell.date} />
                ) : (
                  <td key={cell.date} mix={calendar.day({ value: cell.date })}>
                    {Number(cell.date.slice(8))}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </>
    )
  }
}

export const CalendarDemo = clientEntry(import.meta.url, function CalendarDemo(handle: Handle) {
  let picked: string | null = null

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
      <calendar.Context locale="en-US">
        <div
          aria-label="Appointment date"
          mix={[
            calendar.root(),
            calendar.onValueChange((event) => {
              picked = event.value as string | null
              handle.update()
            }),
          ]}
        >
          <button mix={calendar.previous()}>{chevron("left")}</button>
          <h2 mix={calendar.heading()}>
            <HeadingText />
          </h2>
          <button mix={calendar.next()}>{chevron("right")}</button>
          <calendar.GridContext offset={0}>
            <table mix={calendar.grid()}>
              <Month />
            </table>
          </calendar.GridContext>
        </div>
      </calendar.Context>
      <p aria-live="polite" style={{ margin: 0 }}>
        {picked ? `Appointment on ${format(picked)}` : "Pick a day for your appointment."}
      </p>
    </div>
  )
})
