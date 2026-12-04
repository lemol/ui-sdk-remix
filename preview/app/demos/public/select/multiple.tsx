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
    <div>
      <Select name="languages" multiple defaultValue={["ts", "rust"]} items={languages}>
        <SelectLabel>Languages</SelectLabel>
        <SelectTrigger>
          <SelectValue placeholder="Pick languages" maxLabels={2} />
        </SelectTrigger>
        <SelectContent sideOffset={6} />
      </Select>
    </div>
  )
})
