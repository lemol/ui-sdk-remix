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

export const DatePickerDemo = clientEntry(import.meta.url, function DatePickerDemo(handle: Handle) {
  let due: string | null = null

  return () => (
    <div class="picker-field">
      <Field name="due">
        <FieldLabel class="picker-label">Due date</FieldLabel>
        <DatePicker
          class="picker"
          locale="en-US"
          onValueChange={(value) => {
            due = value as string | null
            handle.update()
          }}
        >
          <div class="picker-control">
            <DatePickerInput class="picker-input" />
            <DatePickerTrigger class="picker-trigger" />
          </div>
          <DatePickerContent class="picker-content" sideOffset={6} align="start">
            <div class="calendar-header">
              <CalendarPrevious class="calendar-step" />
              <CalendarHeading class="calendar-heading" />
              <CalendarNext class="calendar-step" />
            </div>
            <CalendarGrid class="calendar-grid" />
          </DatePickerContent>
          <FieldDescription class="picker-description">
            Type it as <DatePickerHint class="picker-hint" />, or pick it from the calendar.
          </FieldDescription>
        </DatePicker>
      </Field>
      <output class="picker-value">
        Submits <code>due={due ?? ""}</code>
      </output>
    </div>
  )
})

