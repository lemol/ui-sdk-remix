import { clientEntry, type Handle } from "remix/component"
import { calendar } from "ui-sdk-remix/calendar"

const chevron = (direction: "left" | "right") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
    <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </svg>
)

/** The months shown, read from the nearest calendar. */
function HeadingText(handle: Handle) {
  return () => calendar.read(handle).slotState("heading").label
}

/**
 * One month's weekdays and weeks, `offset` months after the first shown,
 * read from the nearest calendar. Ids keep each grid's rows and headers apart.
 */
function Month(handle: Handle<{ offset: number }>) {
  return () => {
    const { offset } = handle.props
    const view = calendar.read(handle)
    const grid = view.slotState("grid", { offset })
    return (
      <>
        <thead>
          <tr mix={calendar.weekdays({ id: String(offset) })}>
            {grid.weekdays.map((weekday, index) => (
              <th key={weekday} scope="col" mix={calendar.weekday({ index, id: `${offset}-${index}` })}>
                {view.slotState("weekday", { index }).label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.weeks.map((week, index) => (
            <tr key={week[0]!.date} mix={calendar.week({ id: `${offset}-${index}` })}>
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

export const CalendarRange = clientEntry(import.meta.url, function CalendarRange(handle: Handle) {
  let range: string[] = []

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
      <calendar.Context mode="range" months={2} locale="en-US">
        <div
          aria-label="Trip dates"
          mix={[
            calendar.root(),
            calendar.onValueChange((event) => {
              range = (event.value as string[] | null) ?? []
              handle.update()
            }),
          ]}
        >
          <button mix={calendar.previous()} aria-label="Previous months">
            {chevron("left")}
          </button>
          <h2 mix={calendar.heading()}>
            <HeadingText />
          </h2>
          <button mix={calendar.next()} aria-label="Next months">
            {chevron("right")}
          </button>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "1.25rem" }}>
            {[0, 1].map((offset) => (
              // Each grid's Context gives the days inside their offset; its id keeps the two grids apart.
              <calendar.GridContext key={offset} offset={offset} id={String(offset)}>
                <table mix={calendar.grid()}>
                  <Month offset={offset} />
                </table>
              </calendar.GridContext>
            ))}
          </div>
        </div>
      </calendar.Context>
      <p aria-live="polite" style={{ margin: 0 }}>
        {range.length === 2 ? `From ${range[0]} to ${range[1]}` : "Pick the first and last day of your trip."}
      </p>
    </div>
  )
})
