import { clientEntry } from "remix/component"
import { DateInput } from "ui-sdk-remix/date-input"

const locales = [
  { locale: "en-US", label: "United States" },
  { locale: "en-GB", label: "United Kingdom" },
  { locale: "de-DE", label: "Germany" },
  { locale: "ja-JP", label: "Japan" },
]

export const DateInputLocales = clientEntry(import.meta.url, function DateInputLocales() {
  return () => (
    <dl style={{ display: "grid", gridTemplateColumns: "auto auto", alignItems: "center", gap: "0.75rem 1.5rem", margin: 0 }}>
      {locales.map(({ locale, label }) => (
        <div key={locale} style={{ display: "contents" }}>
          <dt>{label}</dt>
          <dd style={{ margin: 0 }}>
            <DateInput locale={locale} defaultValue="2025-03-09" aria-label={`Date, ${label}`} />
          </dd>
        </div>
      ))}
    </dl>
  )
})
