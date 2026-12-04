import { clientEntry, type Handle } from "remix/component"
import { datePicker } from "ui-sdk-remix/date-picker"
import { field } from "ui-sdk-remix/field"

const chevron = (direction: "left" | "right") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
    <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </svg>
)

/** The month shown, read from the nearest picker. */
function HeadingText(handle: Handle) {
  return () => datePicker.read(handle).slotState("heading").label
}

/** The format to type a date in, like `MM/DD/YYYY`, read from the nearest picker. */
function HintText(handle: Handle) {
  return () => datePicker.read(handle).slotState("hint").placeholder
}

/** The month's weekdays and weeks, read from the nearest picker's grid. */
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

export const DatePickerDemo = clientEntry(import.meta.url, function DatePickerDemo(handle: Handle) {
  let due: string | null = null

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <field.Context name="due">
        <div mix={field.root()}>
          <label mix={field.label()}>Due date</label>
          <datePicker.Context name="due" locale="en-US">
            <div
              mix={[
                datePicker.root(),
                datePicker.onValueChange((event) => {
                  due = event.value as string | null
                  handle.update()
                }),
              ]}
            >
              <div>
                {/* The field's control mixin goes first, then the input's own: what `<DatePickerInput>` does inside a `<Field>`. */}
                <input mix={[field.control(), datePicker.input()]} />
                <button mix={datePicker.trigger()} />
              </div>
              <div mix={datePicker.content({ sideOffset: 6, align: "start" })}>
                <button mix={datePicker.previous()}>{chevron("left")}</button>
                <h2 mix={datePicker.heading()}>
                  <HeadingText />
                </h2>
                <button mix={datePicker.next()}>{chevron("right")}</button>
                <datePicker.GridContext offset={0}>
                  <table mix={datePicker.grid()}>
                    <Month />
                  </table>
                </datePicker.GridContext>
              </div>
              <p mix={field.description({ value: "hint" })}>
                Type it as{" "}
                <span mix={datePicker.hint()}>
                  <HintText />
                </span>
                , or pick it from the calendar.
              </p>
              <input mix={datePicker.hiddenInput()} />
            </div>
          </datePicker.Context>
        </div>
      </field.Context>
      <output>
        Submits <code>due={due ?? ""}</code>
      </output>
    </div>
  )
})
