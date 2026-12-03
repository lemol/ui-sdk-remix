import { clientEntry, type Handle } from "remix/component"
import { addDays, formatDateRange, todayDate } from "ui-sdk-remix/date"
import {
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "ui-sdk-remix/date-picker"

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
    <div class="picker-field">
      <DatePicker
        class="picker"
        mode="range"
        months={2}
        locale="en-US"
        aria-label="Report period"
        startName="from"
        endName="to"
        onValueChange={(value) => {
          range = value as [string, string] | null
          handle.update()
        }}
      >
        <div class="picker-control">
          <DatePickerInput class="picker-input" aria-label="Start date" />
          <span class="picker-dash" aria-hidden="true">
            –
          </span>
          <DatePickerInput class="picker-input" end aria-label="End date" />
          <DatePickerClear class="picker-clear" aria-label="Clear dates">
            ×
          </DatePickerClear>
          <DatePickerTrigger class="picker-trigger" />
        </div>
        <DatePickerContent class="picker-content picker-content-range" sideOffset={6} align="start">
          <div class="picker-presets" role="group" aria-label="Presets">
            {presets.map((preset) => (
              <DatePickerPreset key={preset.label} class="picker-preset" value={preset.value}>
                {preset.label}
              </DatePickerPreset>
            ))}
          </div>
          <div>
            <div class="calendar-header">
              <CalendarPrevious class="calendar-step" />
              <CalendarHeading class="calendar-heading" />
              <CalendarNext class="calendar-step" />
            </div>
            <div class="calendar-months">
              <CalendarGrid class="calendar-grid" offset={0} />
              <CalendarGrid class="calendar-grid" offset={1} />
            </div>
          </div>
        </DatePickerContent>
      </DatePicker>
      <output class="picker-value">{range ? formatDateRange(range[0], range[1], "en-US") : "No period chosen"}</output>
    </div>
  )
})
