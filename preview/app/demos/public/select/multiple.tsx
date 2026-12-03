import { clientEntry } from "remix/component"
import { Select, SelectContent, SelectLabel, SelectTrigger, SelectValue } from "ui-sdk-remix/select"

// Items as data: the select renders the list, groups included.
const languages = [
  {
    type: "group" as const,
    label: "Web",
    items: [
      { value: "ts", label: "TypeScript" },
      { value: "js", label: "JavaScript" },
      { value: "css", label: "CSS" },
    ],
  },
  {
    type: "group" as const,
    label: "Systems",
    items: [
      { value: "rust", label: "Rust" },
      { value: "go", label: "Go" },
      { value: "zig", label: "Zig" },
    ],
  },
]

export const SelectMultiple = clientEntry(import.meta.url, function SelectMultiple() {
  return () => (
    <div class="select-field">
      <Select name="languages" multiple defaultValue={["ts", "rust"]} items={languages}>
        <SelectLabel class="select-label">Languages</SelectLabel>
        <SelectTrigger class="select-trigger">
          <SelectValue placeholder="Pick languages" maxLabels={2} />
          <svg class="select-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path d="m5 6 3-3 3 3M5 10l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </SelectTrigger>
        <SelectContent class="select-content" sideOffset={6} />
      </Select>
    </div>
  )
})
