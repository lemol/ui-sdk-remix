import { clientEntry, type Handle } from "remix/component"
import { dateInput } from "ui-sdk-remix/date-input"

const locales = [
  { locale: "en-US", label: "United States" },
  { locale: "en-GB", label: "United Kingdom" },
  { locale: "de-DE", label: "Germany" },
  { locale: "ja-JP", label: "Japan" },
]

/**
 * The segments, read from the nearest date input: an `input` for each one you
 * type in, and a `span` for the text between them. Each segment's `key` is
 * its `id`, which tells the parts apart.
 */
function Segments(handle: Handle) {
  return () =>
    dateInput
      .read(handle)
      .slotState("root")
      .segments.map((segment) =>
        segment.editable ? (
          <input key={segment.key} mix={dateInput.segment({ segment, id: segment.key })} />
        ) : (
          <span key={segment.key} mix={dateInput.segment({ segment, id: segment.key })}>
            {segment.text}
          </span>
        ),
      )
}

export const DateInputLocales = clientEntry(import.meta.url, function DateInputLocales() {
  return () => (
    <dl style={{ display: "grid", gridTemplateColumns: "auto auto", alignItems: "center", gap: "0.75rem 1.5rem", margin: 0 }}>
      {locales.map(({ locale, label }) => (
        <div key={locale} style={{ display: "contents" }}>
          <dt>{label}</dt>
          <dd style={{ margin: 0 }}>
            <dateInput.Context locale={locale} defaultValue="2025-03-09">
              <div mix={dateInput.root()} aria-label={`Date, ${label}`}>
                <Segments />
              </div>
            </dateInput.Context>
          </dd>
        </div>
      ))}
    </dl>
  )
})
