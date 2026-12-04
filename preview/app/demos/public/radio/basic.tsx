import { clientEntry } from "remix/component"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { Radio, RadioGroup, RadioIndicator } from "ui-sdk-remix/radio"

const options = [
  { value: "all", label: "All new messages" },
  { value: "mentions", label: "Direct messages and mentions" },
  { value: "none", label: "Nothing" },
]

export const RadioDemo = clientEntry(import.meta.url, function RadioDemo() {
  return () => (
    <Field>
      <FieldLabel>Notify me about</FieldLabel>
      <RadioGroup name="notify" defaultValue="mentions">
        {options.map((option) => (
          <label key={option.value}>
            <Radio value={option.value}>
              <RadioIndicator />
            </Radio>
            {option.label}
          </label>
        ))}
      </RadioGroup>
    </Field>
  )
})
