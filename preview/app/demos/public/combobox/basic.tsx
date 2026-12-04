import { clientEntry, type Handle } from "remix/component"
import {
  Combobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "ui-sdk-remix/combobox"

const timezones = [
  { value: "america/los_angeles", label: "Los Angeles", offset: "UTC−8" },
  { value: "america/new_york", label: "New York", offset: "UTC−5" },
  { value: "america/sao_paulo", label: "São Paulo", offset: "UTC−3" },
  { value: "europe/london", label: "London", offset: "UTC+0" },
  { value: "europe/lisbon", label: "Lisbon", offset: "UTC+0" },
  { value: "africa/luanda", label: "Luanda", offset: "UTC+1" },
  { value: "europe/berlin", label: "Berlin", offset: "UTC+1" },
  { value: "asia/kolkata", label: "Kolkata", offset: "UTC+5:30" },
  { value: "asia/tokyo", label: "Tokyo", offset: "UTC+9" },
  { value: "australia/sydney", label: "Sydney", offset: "UTC+10" },
]

export const ComboboxDemo = clientEntry(import.meta.url, function ComboboxDemo(handle: Handle) {
  let zone: string | null = null

  return () => (
    <div>
      <Combobox
        name="timezone"
        value={zone}
        onValueChange={(next) => {
          zone = next
          handle.update()
        }}
      >
        <ComboboxLabel>Time zone</ComboboxLabel>
        <div>
          <ComboboxInput placeholder="Search cities…" />
          <ComboboxTrigger aria-label="Show time zones" />
          <ComboboxClear aria-label="Clear">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </ComboboxClear>
        </div>
        <ComboboxContent sideOffset={6}>
          <ComboboxList>
            {timezones.map((item) => (
              <ComboboxItem key={item.value} value={item.value} label={item.label}>
                <ComboboxItemText>{item.label}</ComboboxItemText>
                <small>{item.offset}</small>
                <ComboboxItemIndicator />
              </ComboboxItem>
            ))}
          </ComboboxList>
          <ComboboxEmpty>No cities match.</ComboboxEmpty>
        </ComboboxContent>
      </Combobox>
      <p>
        Value: <code>{zone ?? "none"}</code>
      </p>
    </div>
  )
})
