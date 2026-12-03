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
    <dl class="date-locales">
      {locales.map(({ locale, label }) => (
        <div key={locale} class="date-locale">
          <dt>{label}</dt>
          <dd>
            <DateInput class="date-input" locale={locale} defaultValue="2025-03-09" aria-label={`Date, ${label}`} />
          </dd>
        </div>
      ))}
    </dl>
  )
})
