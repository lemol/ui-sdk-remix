import { clientEntry, css, type Handle } from "remix/component"
import { datePicker } from "ui-sdk-remix/date-picker"

const presets = css({ gridColumn: "1 / -1", display: "flex", gap: "0.25rem", "& > button": { flex: 1, whiteSpace: "nowrap" } })
const picked = css({ "&[aria-pressed=true]": { textDecoration: "underline", textUnderlineOffset: "0.3em" } })

/** An ISO date `days` from today. */
const fromToday = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

/** The format to type a date in, like `mm/dd/yyyy`, read from the nearest picker. */
function HintText(handle: Handle) {
  return () => datePicker.read(handle).slotState("hint").placeholder
}

/** The month shown, read from the nearest picker. */
function HeadingText(handle: Handle) {
  return () => datePicker.read(handle).slotState("heading").label
}

/** The month's weekdays and weeks, read from the nearest picker's first grid. */
function Month(handle: Handle) {
  return () => {
    const view = datePicker.read(handle)
    const grid = view.slotState("grid", { offset: 0 })
    return (
      <>
        <thead>
          <tr mix={datePicker.weekdays()}>
            {grid.weekdays.map((weekday, index) => (
              <th key={weekday} scope="col" mix={datePicker.weekday({ index })}>
                {view.slotState("weekday", { index }).label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.weeks.map((week, index) => (
            <tr key={week[0]!.date} mix={datePicker.week({ id: String(index) })}>
              {week.map((cell) =>
                cell.hidden ? (
                  <td key={cell.date} />
                ) : (
                  <td key={cell.date} mix={datePicker.day({ value: cell.date })}>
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

export const DatePickerMixins = clientEntry(import.meta.url, function DatePickerMixins(handle: Handle) {
  const shortcuts = [
    { label: "Tomorrow", value: fromToday(1) },
    { label: "In a week", value: fromToday(7) },
    { label: "In a month", value: fromToday(30) },
  ]
  let reminder: string | null = null
  let last = "none yet"

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <span id="reminder-label">Remind me on</span>
      <datePicker.Context locale="en-US" name="reminder" min={fromToday(0)}>
        <div
          mix={[
            datePicker.root(),
            datePicker.onValueChange((event) => {
              reminder = event.value as string | null
              handle.update()
            }),
            datePicker.onOpenChange((event) => {
              last = `${event.value ? "opened" : "closed"}, by ${event.reason}`
              handle.update()
            }),
          ]}
        >
          <input mix={datePicker.input()} aria-labelledby="reminder-label" />
          <button mix={datePicker.clear()} aria-label="Clear the date" />
          <button mix={datePicker.trigger()} />
          <span mix={datePicker.hint()}>
            <HintText />
          </span>
          <div mix={datePicker.content({ sideOffset: 6, align: "start" })}>
            <button mix={datePicker.previous()} />
            <h2 mix={datePicker.heading()}>
              <HeadingText />
            </h2>
            <button mix={datePicker.next()} />
            <div mix={presets}>
              {shortcuts.map((shortcut) => (
                <button key={shortcut.label} mix={[picked, datePicker.preset({ value: shortcut.value })]}>
                  {shortcut.label}
                </button>
              ))}
            </div>
            <datePicker.GridContext offset={0}>
              <table mix={datePicker.grid()}>
                <Month />
              </table>
            </datePicker.GridContext>
          </div>
          <input mix={datePicker.hiddenInput()} />
        </div>
      </datePicker.Context>
      <p style={{ margin: 0 }}>
        Submits <code>reminder={reminder ?? ""}</code>
        <br />
        <small>Popup: {last}</small>
      </p>
    </div>
  )
})
