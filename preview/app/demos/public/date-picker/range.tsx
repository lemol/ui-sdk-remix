import { clientEntry, type Handle } from "remix/component"
import { addDays, formatDateRange, todayDate } from "ui-sdk-remix/date"
import { datePicker } from "ui-sdk-remix/date-picker"

const chevron = (direction: "left" | "right") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
    <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </svg>
)

/** The month shown, read from the nearest picker. */
function HeadingText(handle: Handle) {
  return () => datePicker.read(handle).slotState("heading").label
}

/**
 * One month's weekdays and weeks, `offset` months after the first shown,
 * read from the nearest picker. Ids keep each grid's rows and headers apart.
 */
function Month(handle: Handle<{ offset: number }>) {
  return () => {
    const { offset } = handle.props
    const view = datePicker.read(handle)
    const grid = view.slotState("grid", { offset })
    return (
      <>
        <thead>
          <tr mix={datePicker.weekdays({ id: String(offset) })}>
            {grid.weekdays.map((weekday, index) => (
              <th key={weekday} scope="col" mix={datePicker.weekday({ index, id: `${offset}-${index}` })}>
                {view.slotState("weekday", { index }).label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.weeks.map((week, index) => (
            <tr key={week[0]!.date} mix={datePicker.week({ id: `${offset}-${index}` })}>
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

export const DatePickerRange = clientEntry(import.meta.url, function DatePickerRange(handle: Handle) {
  const today = todayDate()
  const presets: { label: string; value: [string, string] }[] = [
    { label: "Today", value: [today, today] },
    { label: "Last 7 days", value: [addDays(today, -6), today] },
    { label: "Last 30 days", value: [addDays(today, -29), today] },
    { label: "Next week", value: [addDays(today, 1), addDays(today, 7)] },
  ]
  let range: [string, string] | null = null

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <datePicker.Context mode="range" months={2} locale="en-US" startName="from" endName="to">
        <div
          style={{ width: "20rem" }}
          aria-label="Report period"
          mix={[
            datePicker.root(),
            datePicker.onValueChange((event) => {
              range = event.value as [string, string] | null
              handle.update()
            }),
          ]}
        >
          <div>
            {/* Each end's input and hidden input has an id, which tells the two apart. */}
            <input mix={datePicker.input({ id: "start" })} aria-label="Start date" />
            <span aria-hidden="true" style={{ paddingInline: "0.375rem" }}>
              –
            </span>
            <input mix={datePicker.input({ end: true, id: "end" })} aria-label="End date" />
            <button mix={datePicker.clear()} aria-label="Clear dates" />
            <button mix={datePicker.trigger()} />
          </div>
          <div mix={datePicker.content({ sideOffset: 6, align: "start" })}>
            <button mix={datePicker.previous()}>{chevron("left")}</button>
            <h2 mix={datePicker.heading()}>
              <HeadingText />
            </h2>
            <button mix={datePicker.next()}>{chevron("right")}</button>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "1.25rem" }}>
              {[0, 1].map((offset) => (
                <datePicker.GridContext key={offset} offset={offset} id={String(offset)}>
                  <table mix={datePicker.grid()}>
                    <Month offset={offset} />
                  </table>
                </datePicker.GridContext>
              ))}
            </div>
            <div role="group" aria-label="Presets" style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {presets.map((preset) => (
                <button key={preset.label} mix={datePicker.preset({ value: preset.value })}>
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <input mix={datePicker.hiddenInput({ id: "start" })} />
          <input mix={datePicker.hiddenInput({ end: true, id: "end" })} />
        </div>
      </datePicker.Context>
      <output>{range ? formatDateRange(range[0], range[1], "en-US") : "No period chosen"}</output>
    </div>
  )
})
