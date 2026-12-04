import { clientEntry, type Handle } from "remix/component"
import { segmentedControl } from "ui-sdk-remix/segmented-control"

const densities = [
  { value: "compact", label: "Compact", padding: "0.25rem 0.5rem" },
  { value: "comfortable", label: "Comfortable", padding: "0.5rem 0.75rem" },
  { value: "spacious", label: "Spacious", padding: "0.875rem 1rem" },
]

const rows = ["Inbox", "Drafts", "Sent"]

export const SegmentedControlMixins = clientEntry(import.meta.url, function SegmentedControlMixins(handle: Handle) {
  let density = densities[1]!
  let last = "None yet"

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", width: "min(100%, 22rem)" }}>
      <segmentedControl.Context name="density" defaultValue={density.value}>
        <div
          aria-label="Density"
          mix={[
            segmentedControl.root(),
            segmentedControl.onValueChange((event) => {
              density = densities.find((option) => option.value === event.value) ?? density
              last = `${String(event.value)}, by ${event.reason} from the ${event.source}`
              handle.update()
            }),
          ]}
        >
          <span mix={segmentedControl.indicator({ followHover: true })} />
          {densities.map((option) => [
            <button key={option.value} mix={segmentedControl.item({ value: option.value })}>
              {option.label}
            </button>,
            <input key={`${option.value}-input`} mix={segmentedControl.input({ value: option.value })} />,
          ])}
        </div>
      </segmentedControl.Context>
      <ul style={{ margin: 0, padding: 0, listStyle: "none", border: "1px solid var(--ui-border)", borderRadius: "0.5rem" }}>
        {rows.map((row) => (
          <li key={row} style={{ padding: density.padding, borderTop: row === rows[0] ? "none" : "1px solid var(--ui-border)" }}>
            {row}
          </li>
        ))}
      </ul>
      <small>Last change: {last}</small>
    </div>
  )
})
