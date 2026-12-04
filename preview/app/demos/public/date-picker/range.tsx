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

const chevron = (direction: "left" | "right") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
    <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </svg>
)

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
      <DatePicker
        style={{ width: "20rem" }}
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
        <div>
          <DatePickerInput aria-label="Start date" />
          <span aria-hidden="true" style={{ paddingInline: "0.375rem" }}>
            –
          </span>
          <DatePickerInput end aria-label="End date" />
          <DatePickerClear aria-label="Clear dates" />
          <DatePickerTrigger />
        </div>
        <DatePickerContent sideOffset={6} align="start">
          <CalendarPrevious>{chevron("left")}</CalendarPrevious>
          <CalendarHeading />
          <CalendarNext>{chevron("right")}</CalendarNext>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "1.25rem" }}>
            <CalendarGrid offset={0} />
            <CalendarGrid offset={1} />
          </div>
          <div role="group" aria-label="Presets" style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {presets.map((preset) => (
              <DatePickerPreset key={preset.label} value={preset.value}>
                {preset.label}
              </DatePickerPreset>
            ))}
          </div>
        </DatePickerContent>
      </DatePicker>
      <output>{range ? formatDateRange(range[0], range[1], "en-US") : "No period chosen"}</output>
    </div>
  )
})
