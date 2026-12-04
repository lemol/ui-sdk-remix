import { clientEntry, css, type Handle } from "remix/component"
import { calendar } from "ui-sdk-remix/calendar"

const header = css({ gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: "0.25rem" })
const selects = css({ flex: 1, display: "flex", justifyContent: "center", gap: "0.25rem" })

/** A month or year `select`'s options, read from the nearest calendar. */
function Options(handle: Handle<{ slot: "month-select" | "year-select" }>) {
  return () =>
    calendar
      .read(handle)
      .slotState(handle.props.slot)
      .options.map((option) => (
        <option key={option.value} value={String(option.value)} disabled={option.disabled}>
          {option.label}
        </option>
      ))
}

/** The month's weekdays and weeks, read from the nearest calendar's first grid. */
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

const weekdays = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" })
const format = (date: string) => weekdays.format(new Date(`${date}T00:00`))

export const CalendarMixins = clientEntry(import.meta.url, function CalendarMixins(handle: Handle) {
  let days: string[] = []

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
      <calendar.Context mode="multiple" locale="en-US" unavailable={{ weekday: [0, 6] }} fixedWeeks>
        <div
          aria-label="Days off"
          mix={[
            calendar.root(),
            calendar.onValueChange((event) => {
              days = (event.value as string[] | null) ?? []
              handle.update()
            }),
          ]}
        >
          <div mix={header}>
            <button mix={calendar.previous()} />
            <div mix={selects}>
              <select mix={calendar.monthSelect()}>
                <Options slot="month-select" />
              </select>
              <select mix={calendar.yearSelect()}>
                <Options slot="year-select" />
              </select>
            </div>
            <button mix={calendar.next()} />
          </div>
          <calendar.GridContext offset={0}>
            <table mix={calendar.grid()}>
              <Month />
            </table>
          </calendar.GridContext>
        </div>
      </calendar.Context>
      <p aria-live="polite" style={{ margin: 0, maxWidth: "22rem", textAlign: "center" }}>
        {days.length ? `Days off: ${days.map(format).join(", ")}` : "Pick your days off. Weekends are already free."}
      </p>
    </div>
  )
})
