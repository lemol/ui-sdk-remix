import { clientEntry, type Handle } from "remix/component"
import { select } from "ui-sdk-remix/select"

// Items as data: the select learns their labels from it, and the markup writes them as groups.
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

/** A multiple select submits one hidden input per chosen value, written from the value it reads. */
function ValueInputs(handle: Handle) {
  return () => {
    // A list's value is an array when it's multiple.
    const { value } = select.read(handle).state
    return Array.isArray(value) && value.map((item) => <input key={item} mix={select.valueInput({ value: item })} />)
  }
}

/** The chosen labels, two at most, or the placeholder, read from the select around: the server renders it too. */
function ValueText(handle: Handle) {
  return () => {
    const value = select.read(handle).slotState("value", { placeholder: "Pick languages", maxLabels: 2 })
    return value.placeholder ? "Pick languages" : value.label
  }
}

export const SelectMultiple = clientEntry(import.meta.url, function SelectMultiple() {
  return () => (
    <div>
      <select.Context name="languages" multiple defaultValue={["ts", "rust"]} items={languages}>
        <div mix={select.root()}>
          <label mix={select.label()}>Languages</label>
          <button mix={select.trigger()}>
            <span mix={select.value({ placeholder: "Pick languages", maxLabels: 2 })}>
              <ValueText />
            </span>
          </button>
          <div mix={select.content({ sideOffset: 6 })}>
            <div mix={select.list()}>
              {languages.map((group) => (
                <select.GroupContext key={group.label}>
                  <div mix={select.group()}>
                    <div mix={select.groupLabel()}>{group.label}</div>
                    {group.items.map((item) => (
                      <select.ItemContext key={item.value} value={item.value} label={item.label}>
                        <div mix={select.item()}>
                          <span mix={select.itemText()}>{item.label}</span>
                          <span mix={select.itemIndicator()} />
                        </div>
                      </select.ItemContext>
                    ))}
                  </div>
                </select.GroupContext>
              ))}
            </div>
          </div>
          <ValueInputs />
        </div>
      </select.Context>
    </div>
  )
})
