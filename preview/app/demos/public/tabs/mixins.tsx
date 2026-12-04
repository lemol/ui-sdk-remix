import { clientEntry, css, type Handle } from "remix/component"
import { tabs } from "ui-sdk-remix/tabs"

const sections = [
  { value: "overview", label: "Overview", text: "Three deployments today, all healthy." },
  { value: "activity", label: "Activity", text: "Ada merged “Fix the date picker's month header”." },
  { value: "settings", label: "Settings", text: "Rename the project, or move it to another team." },
]

const selected = css({
  '&[aria-selected="true"]': { textDecoration: "underline", textUnderlineOffset: "0.3em" },
})

export const TabsMixins = clientEntry(import.meta.url, function TabsMixins(handle: Handle) {
  let last = "None yet"

  return () => (
    <tabs.Context defaultValue="overview">
      <section
        style={{ width: "min(100%, 28rem)" }}
        mix={[
          tabs.root(),
          tabs.onValueChange((event) => {
            last = `${String(event.value)}, by ${event.reason} from the ${event.source}`
            handle.update()
          }),
        ]}
      >
        <nav mix={tabs.list()} aria-label="Project">
          {sections.map((section) => (
            <button key={section.value} mix={[selected, tabs.tab({ value: section.value })]}>
              {section.label}
            </button>
          ))}
        </nav>
        {sections.map((section) => (
          <article key={section.value} mix={tabs.panel({ value: section.value })}>
            <h3>{section.label}</h3>
            <p>{section.text}</p>
          </article>
        ))}
        <p>
          <small>Last change: {last}</small>
        </p>
      </section>
    </tabs.Context>
  )
})
