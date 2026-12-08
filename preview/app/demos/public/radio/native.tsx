import { clientEntry } from "remix/component"
import { radioGroup } from "ui-sdk-remix/radio/native"

const options = [
  { value: "all", label: "All new messages" },
  { value: "mentions", label: "Direct messages and mentions" },
  { value: "none", label: "Nothing" },
]

export const NativeRadioDemo = clientEntry(import.meta.url, function NativeRadioDemo() {
  return () => (
    <radioGroup.Context>
      {/* A fieldset of radios that share a name: its legend names the group, and the checked one is its value. */}
      <fieldset mix={radioGroup.root()}>
        <legend>Notify me about</legend>
        {options.map((option) => (
          <label key={option.value}>
            <input type="radio" name="notify" value={option.value} defaultChecked={option.value === "mentions"} />
            {option.label}
          </label>
        ))}
      </fieldset>
    </radioGroup.Context>
  )
})
