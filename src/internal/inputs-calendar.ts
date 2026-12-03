import type { CalendarGridState } from "@ui-sdk/core/calendar"
import type { Handle } from "remix/component"
import { createContext, type PrimitiveHandle } from "../primitive.tsx"

/**
 * The instance calendar parts render: a Calendar's, or a Date Picker's,
 * which renders the same parts over its own primitive.
 */
export const CalendarContext = createContext<PrimitiveHandle<any> | null>("UiSdkCalendar")

/** The grid a calendar's weekdays, weeks and days belong to. */
export const GridContext = createContext<{ offset: number; state: CalendarGridState } | null>("UiSdkCalendarGrid")

export function useCalendar(handle: Handle<any, any>, part: string): PrimitiveHandle<any> {
  const calendar = CalendarContext.get(handle)
  if (!calendar) {
    throw new Error(`<${part}> must be used inside <Calendar> or <DatePickerContent>.`)
  }
  return calendar
}

export function useGrid(handle: Handle<any, any>, part: string) {
  const grid = GridContext.get(handle)
  if (!grid) {
    throw new Error(`<${part}> must be used inside <CalendarGrid>.`)
  }
  return grid
}
