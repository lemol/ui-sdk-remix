import { clientEntry, type Handle } from "remix/component"
import {
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  DatePicker,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerTrigger,
} from "ui-sdk-remix/date-picker"
import { Field, FieldDescription, FieldLabel } from "ui-sdk-remix/field"

const chevron = (direction: "left" | "right") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
    <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </svg>
)

export const DatePickerDemo = clientEntry(import.meta.url, function DatePickerDemo(handle: Handle) {
  let due: string | null = null

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <Field name="due">
        <FieldLabel>Due date</FieldLabel>
        <DatePicker
          locale="en-US"
          onValueChange={(value) => {
            due = value as string | null
            handle.update()
          }}
        >
          <div>
            <DatePickerInput />
            <DatePickerTrigger />
          </div>
          <DatePickerContent sideOffset={6} align="start">
            <CalendarPrevious>{chevron("left")}</CalendarPrevious>
            <CalendarHeading />
            <CalendarNext>{chevron("right")}</CalendarNext>
            <CalendarGrid />
          </DatePickerContent>
          <FieldDescription>
            Type it as <DatePickerHint />, or pick it from the calendar.
          </FieldDescription>
        </DatePicker>
      </Field>
      <output>
        Submits <code>due={due ?? ""}</code>
      </output>
    </div>
  )
})
