import {
  calendar as calendarPrimitive,
  type CalendarDayState,
  type CalendarGridCell,
  type CalendarGridState,
  type CalendarHeadingState,
  type CalendarOptions,
  type CalendarSelectState,
  type CalendarState,
  type CalendarStepState,
  type CalendarWeekdayState,
} from "@ui-sdk/core/calendar"
import { schemaOf } from "@ui-sdk/core/renderer"
import type { OptionsOf } from "@ui-sdk/core"
import type { Handle, RemixNode } from "remix/component"
import type { ModeOptions } from "./internal/modes.ts"
import { CalendarContext, GridContext, useCalendar, useGrid } from "./internal/inputs-calendar.ts"
import { defaultValueMixin, splitOptions } from "./internal/inputs-shared.tsx"
import { createMixins, PartView, usePart, usePrimitive, type PartProps } from "./primitive.tsx"

/**
 * The calendar, the Remix way: `calendar.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below render the same behavior. @stable
 */
export const calendar = createMixins(calendarPrimitive as typeof calendarPrimitive & { generic?: CalendarGeneric })

type CalendarMode = NonNullable<OptionsOf<typeof calendarPrimitive>["mode"]>

/** A calendar's value in each mode: an ISO date, a list of them, or `[start, end]`. */
type CalendarValueOf<M> = M extends "multiple" ? string[] : M extends "range" ? [string, string] : string

type CalendarModeOptions<M> = M extends CalendarMode
  ? ModeOptions<typeof calendarPrimitive, M, "single", CalendarValueOf<M>>
  : never

/**
 * The calendar's types, by its `mode`: `calendar.Context` takes it from its
 * `mode` prop, and `calendar.of<"multiple">()` names it for listeners and
 * reads. Until then a value is any mode's.
 */
interface CalendarGeneric {
  T: CalendarMode
  options: CalendarModeOptions<this["T"] & CalendarMode>
}

const optionKeys = Object.keys(schemaOf(calendarPrimitive).options)

export type CalendarProps = CalendarOptions & PartProps<"div", CalendarState>

/**
 * A month grid to pick a date, several dates or a range from, with
 * keyboard navigation through days, weeks and months. Without children it
 * renders its header, Previous and Next, and a grid per month in `months`.
 * @stable
 */
export function Calendar(handle: Handle<CalendarProps>) {
  const calendar = usePrimitive(handle, calendarPrimitive, () => splitOptions(handle.props, optionKeys)[0] as never)
  const root = usePart(handle, calendar, "root", "div")
  return () => {
    const [options, props] = splitOptions(handle.props, optionKeys)
    const { children, ...rest } = props
    const content =
      children === undefined ? (
        <>
          <div>
            <CalendarPrevious />
            <CalendarHeading />
            <CalendarNext />
          </div>
          {Array.from({ length: Math.max(1, Math.floor(options.months ?? 1) || 1) }, (_, offset) => (
            <CalendarGrid key={offset} offset={offset} />
          ))}
        </>
      ) : (
        children
      )
    // In a context of its own, since a Date Picker renders the same parts over its own primitive.
    return <CalendarContext.Provider value={calendar}>{root.render({}, { ...rest, children: content })}</CalendarContext.Provider>
  }
}

const label = (state: { label: string }) => state.label

/** The month shown, as text that screen readers hear change. @stable */
export function CalendarHeading(handle: Handle<PartProps<"h2", CalendarHeadingState>>) {
  const view = new PartView(handle, "heading")
  return () => {
    const { children = label, ...props } = handle.props
    return view.render(useCalendar(handle, "CalendarHeading"), {}, { ...props, children }, "h2")
  }
}

const options = (state: CalendarSelectState) =>
  state.options.map((option) => (
    <option key={option.value} value={String(option.value)} disabled={option.disabled}>
      {option.label}
    </option>
  ))

function createSelect(slot: "month-select" | "year-select", name: string) {
  function Select(handle: Handle<PartProps<"select", CalendarSelectState>>) {
    const view = new PartView(handle, slot, defaultValueMixin)
    return () => {
      const { render, children = options, ...props } = handle.props
      return view.render(
        useCalendar(handle, name),
        {},
        { ...props, children, render },
        "select",
      )
    }
  }
  Object.defineProperty(Select, "name", { value: name })
  return Select
}

/** A `select` of the year's months, to jump to one. @stable */
export const CalendarMonthSelect = createSelect("month-select", "CalendarMonthSelect")
/** A `select` of years, to jump to one. @stable */
export const CalendarYearSelect = createSelect("year-select", "CalendarYearSelect")

function createStep(slot: "previous" | "next", name: string) {
  function Step(handle: Handle<PartProps<"button", CalendarStepState>>) {
    const view = new PartView(handle, slot)
    return () => {
      const { children = slot === "previous" ? "‹" : "›", ...props } = handle.props
      return view.render(useCalendar(handle, name), {}, { ...props, children }, "button")
    }
  }
  Object.defineProperty(Step, "name", { value: name })
  return Step
}

/** Turns to the previous month, or page of months. @stable */
export const CalendarPrevious = createStep("previous", "CalendarPrevious")
/** Turns to the next month, or page of months. @stable */
export const CalendarNext = createStep("next", "CalendarNext")

const defaultGrid = () => (
  <>
    <CalendarWeekdays />
    <CalendarWeeks />
  </>
)

/**
 * A month's `table` of days, `offset` months after the first shown.
 * Without children it renders its weekdays and weeks.
 * @stable
 */
export function CalendarGrid(
  handle: Handle<Omit<PartProps<"table", CalendarGridState>, "children"> & {
    offset?: number
    children?: RemixNode | ((state: CalendarGridState) => RemixNode)
  }>,
) {
  const view = new PartView(handle, "grid")
  return () => {
    const { offset = 0, children, ...props } = handle.props
    const content = (state: CalendarGridState) => {
      // Read here, so the grid renders again when they change.
      const grid = { month: state.month, label: state.label, weekdays: state.weekdays, weeks: state.weeks }
      return (
        <GridContext.Provider value={{ offset, state: grid }}>
          {children === undefined ? defaultGrid() : typeof children === "function" ? children(grid) : children}
        </GridContext.Provider>
      )
    }
    return view.render(
      useCalendar(handle, "CalendarGrid"),
      { offset, id: String(offset) },
      { ...props, children: content },
      "table",
    )
  }
}

/** The grid's header row of weekday names. `children` renders each, by index. @stable */
export function CalendarWeekdays(
  handle: Handle<Omit<PartProps<"thead">, "children"> & { children?: (index: number) => RemixNode }>,
) {
  return () => {
    const calendar = useCalendar(handle, "CalendarWeekdays")
    const { offset, state } = useGrid(handle, "CalendarWeekdays")
    const { children, ...props } = handle.props
    return (
      <thead {...(props as {})}>
        <tr mix={calendar.part("weekdays", { id: String(offset) })}>
          {state.weekdays.map((weekday, index) =>
            children ? (
              <Keyed key={weekday}>{children(index)}</Keyed>
            ) : (
              <CalendarWeekday key={weekday} index={index} />
            ),
          )}
        </tr>
      </thead>
    )
  }
}

/** A weekday's name in the header row. @stable */
export function CalendarWeekday(handle: Handle<PartProps<"th", CalendarWeekdayState> & { index: number }>) {
  const view = new PartView(handle, "weekday")
  return () => {
    const { offset } = useGrid(handle, "CalendarWeekday")
    const { index, children = label, ...props } = handle.props
    return view.render(
      useCalendar(handle, "CalendarWeekday"),
      { index, id: `${offset}-${index}` },
      { scope: "col", ...props, children },
      "th",
    )
  }
}

/** The grid's rows of days. `children` renders each day, from its cell. @stable */
export function CalendarWeeks(
  handle: Handle<Omit<PartProps<"tbody">, "children"> & { children?: (cell: CalendarGridCell) => RemixNode }>,
) {
  return () => {
    const calendar = useCalendar(handle, "CalendarWeeks")
    const { offset, state } = useGrid(handle, "CalendarWeeks")
    const { children, ...props } = handle.props
    return (
      <tbody {...(props as {})}>
        {state.weeks.map((week, index) => (
          <tr key={week[0]!.date} mix={calendar.part("week", { id: `${offset}-${index}` })}>
            {week.map((cell) =>
              cell.hidden ? (
                <td key={cell.date} />
              ) : children ? (
                <Keyed key={cell.date}>{children(cell)}</Keyed>
              ) : (
                <CalendarDay key={cell.date} value={cell.date} />
              ),
            )}
          </tr>
        ))}
      </tbody>
    )
  }
}

/** A day: a grid cell that selects its date when pressed. @stable */
export function CalendarDay(handle: Handle<PartProps<"td", CalendarDayState> & { value: string }>) {
  const view = new PartView(handle, "day")
  return () => {
    const grid = GridContext.get(handle)
    const { value, children = label, ...props } = handle.props
    return view.render(
      useCalendar(handle, "CalendarDay"),
      { value, offset: grid?.offset ?? 0 },
      { ...props, children },
      "td",
    )
  }
}

/** Gives rendered content a key among its siblings. */
function Keyed(handle: Handle<{ children?: RemixNode }>) {
  return () => handle.props.children
}

export { createCalendarController } from "@ui-sdk/core/calendar"
export type * from "@ui-sdk/core/calendar"
