import { clientEntry, type Handle } from "remix/component"
import { combobox } from "ui-sdk-remix/combobox"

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

/** The empty part stays in the page as a live region: its text is there only while nothing matches. */
function EmptyText(handle: Handle) {
  return () => (combobox.read(handle).slotState("empty").empty ? "No cities match." : null)
}

export const ComboboxDemo = clientEntry(import.meta.url, function ComboboxDemo(handle: Handle) {
  let zone: string | null = null

  return () => (
    <div>
      <combobox.Context
        name="timezone"
        value={zone}
        onValueChange={(next) => {
          zone = next as string | null
          handle.update()
        }}
      >
        <label mix={combobox.label()}>Time zone</label>
        <div>
          <input mix={combobox.input()} placeholder="Search cities…" />
          <button mix={combobox.trigger()} aria-label="Show time zones" />
          <button mix={combobox.clear()} aria-label="Clear">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </button>
        </div>
        <div mix={combobox.content({ sideOffset: 6 })}>
          <div mix={combobox.list()}>
            {timezones.map((item) => (
              <combobox.ItemContext key={item.value} value={item.value} label={item.label}>
                <div mix={combobox.item()}>
                  {/* With `write`, core writes the text, with what matches the query in <mark>. */}
                  <span mix={combobox.itemText({ text: item.label, write: true })}>{item.label}</span>
                  <small>{item.offset}</small>
                  <span mix={combobox.itemIndicator()} />
                </div>
              </combobox.ItemContext>
            ))}
          </div>
          <div mix={combobox.empty()}>
            <EmptyText />
          </div>
        </div>
        <input mix={combobox.formInput()} />
      </combobox.Context>
      <p>
        Value: <code>{zone ?? "none"}</code>
      </p>
    </div>
  )
})
