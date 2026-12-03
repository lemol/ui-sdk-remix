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
    <div class="combobox-field">
      <Combobox
        name="timezone"
        value={zone}
        onValueChange={(next) => {
          zone = next
          handle.update()
        }}
      >
        <ComboboxLabel class="combobox-label">Time zone</ComboboxLabel>
        <div class="combobox-control">
          <ComboboxInput class="combobox-input" placeholder="Search cities…" />
          <ComboboxClear class="combobox-icon-button" aria-label="Clear">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </ComboboxClear>
          <ComboboxTrigger class="combobox-icon-button" aria-label="Show time zones">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </ComboboxTrigger>
        </div>
        <ComboboxContent class="combobox-content" sideOffset={6}>
          <ComboboxList class="combobox-list">
            {timezones.map((item) => (
              <ComboboxItem key={item.value} value={item.value} label={item.label} class="combobox-item">
                <ComboboxItemIndicator class="combobox-indicator">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.6" />
                  </svg>
                </ComboboxItemIndicator>
                <ComboboxItemText class="combobox-item-text">{item.label}</ComboboxItemText>
                <span class="combobox-item-meta">{item.offset}</span>
              </ComboboxItem>
            ))}
          </ComboboxList>
          <ComboboxEmpty class="combobox-empty">No cities match.</ComboboxEmpty>
        </ComboboxContent>
      </Combobox>
      <p class="combobox-output">
        Value: <code>{zone ?? "none"}</code>
      </p>
    </div>
  )
})
