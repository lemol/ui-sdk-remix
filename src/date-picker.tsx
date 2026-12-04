import {
  datePicker as datePickerPrimitive,
  type DatePickerClearState,
  type DatePickerContentProps,
  type DatePickerContentState,
  type DatePickerHintState,
  type DatePickerInputState,
  type DatePickerOptions,
  type DatePickerPresetState,
  type DatePickerState,
  type DatePickerTriggerState,
  type DatePickerValue,
} from "@ui-sdk/core/date-picker"
import { schemaOf } from "@ui-sdk/core/renderer"
import type { OptionsOf } from "@ui-sdk/core"
import type { ElementProps, Handle, RemixNode } from "remix/component"
import type { ModeOptions } from "./internal/modes.ts"
import { jsx } from "remix/component/jsx-runtime"
import { CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious } from "./calendar.tsx"
import { FieldContext, joinField, withMix, type FieldJoin } from "./internal/field-context.ts"
import { CalendarContext } from "./internal/inputs-calendar.ts"
import { defaultValueMixin, inViewport, splitOptions } from "./internal/inputs-shared.tsx"
import {
  createContext,
  createMixins, createParts,
  PartView,
  usePart,
  usePrimitive,
  type PartProps,
  type PrimitiveHandle,
  withContainer,
} from "./primitive.tsx"

const optionKeys = Object.keys(schemaOf(datePickerPrimitive).options)
/**
 * The date picker, the Remix way: `datePicker.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const datePicker = createMixins(datePickerPrimitive as typeof datePickerPrimitive & { generic?: DatePickerGeneric })

type DatePickerMode = NonNullable<OptionsOf<typeof datePickerPrimitive>["mode"]>

type DatePickerModeOptions<M> = M extends DatePickerMode
  ? ModeOptions<typeof datePickerPrimitive, M, "single", M extends "range" ? [string, string] : string>
  : never

/**
 * The date picker's types, by its `mode`: `datePicker.Context` takes it from
 * its `mode` prop, and `datePicker.of<"range">()` names it for listeners and
 * reads. Until then a value is either mode's.
 */
interface DatePickerGeneric {
  T: DatePickerMode
  options: DatePickerModeOptions<this["T"] & DatePickerMode>
}

const parts = createParts(datePicker, { clear: "button" })

type Picker = { handle: PrimitiveHandle<typeof datePickerPrimitive>; field: FieldJoin | null }

const DatePickerContext = createContext<Picker | null>("UiSdkDatePicker")

function useDatePicker(handle: Handle<any, any>, part: string): Picker {
  const picker = DatePickerContext.get(handle)
  if (!picker) {
    throw new Error(`<${part}> must be used inside <DatePicker>.`)
  }
  return picker
}

export type DatePickerProps = DatePickerOptions &
  Omit<PartProps<"div", DatePickerState>, "defaultValue" | "children"> & {
    children?: RemixNode | ((state: DatePickerState) => RemixNode)
  }

/**
 * A date field with a calendar that opens from it: type a date, or pick
 * one, several or a range. Without children it renders its input (two for
 * a range), a trigger and the calendar. Submits ISO dates with its form,
 * and joins a Field.
 * @stable
 */
export function DatePicker(handle: Handle<DatePickerProps>) {
  const picker = usePrimitive(handle, datePickerPrimitive, () => {
    const [options] = splitOptions(handle.props, optionKeys)
    const field = FieldContext.get(handle)
    return {
      ...options,
      disabled: options.disabled || field?.disabled,
      name: options.name ?? field?.name,
    } as never
  })
  const root = usePart(handle, picker, "root", "div")
  return () => {
    const field = joinField(FieldContext.get(handle) ?? null)
    const [options, props] = splitOptions(handle.props, optionKeys)
    const { children, ...rest } = props
    const { name, startName, endName } = options
    const content = (state: DatePickerState) => {
      const range = state.mode === "range"
      const submitsStart = range ? (startName ?? name ?? field?.name) : (name ?? field?.name)
      const submitsEnd = range && (endName ?? name ?? field?.name)
      return (
        <>
          {children === undefined ? (
            <>
              <DatePickerInput />
              {range && <DatePickerInput end />}
              <DatePickerTrigger />
              <DatePickerContent />
            </>
          ) : typeof children === "function" ? (
            children(state)
          ) : (
            children
          )}
          {submitsStart && <input mix={picker.part("hidden-input", { id: "start" } as never)} />}
          {submitsEnd && <input mix={picker.part("hidden-input", { end: true, id: "end" } as never)} />}
        </>
      )
    }
    return withContainer(
      options.container as Element | null | undefined,
      <DatePickerContext.Provider value={{ handle: picker, field }}>
        <CalendarContext.Provider value={picker}>{root.render({}, { ...rest, children: content } as never)}</CalendarContext.Provider>
      </DatePickerContext.Provider>,
    )
  }
}

/**
 * The text field a date is typed into, or the end date's with `end`. The
 * start input takes the Field's id and label.
 * @stable
 */
export function DatePickerInput(handle: Handle<PartProps<"input", DatePickerInputState> & { end?: boolean }>) {
  // Core writes what's typed and picked; the rendered text only starts it.
  const view = new PartView(handle, "input", defaultValueMixin)
  return () => {
    const { handle: picker, field } = useDatePicker(handle, "DatePickerInput")
    const { end, mix, ...props } = handle.props
    const joined = field && !end ? field.mix(props) : undefined
    return view.render(picker, { end, id: end ? "end" : "start" }, { ...props, mix: withMix(mix, joined) }, "input")
  }
}

const calendarIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
    <rect x="2" y="3" width="12" height="11" rx="1.5" />
    <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" />
  </svg>
)

/** The button that opens the calendar. Its children default to a calendar icon. @stable */
export function DatePickerTrigger(handle: Handle<PartProps<"button", DatePickerTriggerState>>) {
  const view = new PartView(handle, "trigger")
  return () => {
    const { children = calendarIcon, ...props } = handle.props
    return view.render(useDatePicker(handle, "DatePickerTrigger").handle, {}, { ...props, children }, "button")
  }
}

/**
 * The calendar's popup. Without children it renders the header and a grid
 * per month. It renders where it's written, and goes into the browser's
 * top layer as it opens.
 * @stable
 */
export function DatePickerContent(
  handle: Handle<DatePickerContentProps & PartProps<"div", DatePickerContentState>>,
) {
  const view = new PartView(handle, "content")
  return () => {
    const picker = useDatePicker(handle, "DatePickerContent").handle
    const {
      side,
      align,
      sideOffset,
      alignOffset,
      collisionPadding,
      arrowPadding,
      anchor,
      finalFocus,
      keepMounted,
      container,
      children,
      render,
      ...props
    } = handle.props as Record<string, any>
    const content = {
      side,
      align,
      sideOffset,
      alignOffset,
      collisionPadding,
      arrowPadding,
      anchor,
      finalFocus,
      keepMounted,
      container,
    }
    const months = Math.max(1, Number((picker.instance.get() as { months?: number }).months ?? 1) || 1)
    const body =
      children === undefined ? (
        <>
          <div>
            <CalendarPrevious />
            <CalendarHeading />
            <CalendarNext />
          </div>
          {Array.from({ length: months }, (_, offset) => (
            <CalendarGrid key={offset} offset={offset} />
          ))}
        </>
      ) : (
        children
      )
    const inSheet = (merged: ElementProps, state: DatePickerContentState) =>
      inViewport(picker, render ? render(merged, state) : jsx("div", merged))
    return view.render(picker, content, { ...props, children: body, render: inSheet }, "div")
  }
}

const placeholder = (state: DatePickerHintState) => state.placeholder

/** The format a date is typed in, like `mm/dd/yyyy`, as text. @stable */
export function DatePickerHint(handle: Handle<PartProps<"span", DatePickerHintState>>) {
  const view = new PartView(handle, "hint")
  return () => {
    const { children = placeholder, ...props } = handle.props
    return view.render(useDatePicker(handle, "DatePickerHint").handle, {}, { ...props, children }, "span")
  }
}

/** Clears the picked dates. @stable */
export const DatePickerClear: (handle: Handle<PartProps<"button", DatePickerClearState>>) => () => RemixNode =
  parts.Clear as never

/** Picks a preset `value`, like "Last 7 days". @stable */
export function DatePickerPreset(
  handle: Handle<Omit<PartProps<"button", DatePickerPresetState>, "value"> & { value: DatePickerValue }>,
) {
  const view = new PartView(handle, "preset")
  return () => {
    const { value, ...props } = handle.props
    return view.render(
      useDatePicker(handle, "DatePickerPreset").handle,
      { value, id: JSON.stringify(value) },
      props,
      "button",
    )
  }
}

export {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
} from "./calendar.tsx"
export { createDatePickerController } from "@ui-sdk/core/date-picker"
export type * from "@ui-sdk/core/date-picker"
