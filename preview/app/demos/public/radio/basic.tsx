import { clientEntry } from "remix/component"
import { Radio, RadioGroup, RadioIndicator } from "ui-sdk-remix/radio"

const options = [
  { value: "all", label: "All new messages" },
  { value: "mentions", label: "Direct messages and mentions" },
  { value: "none", label: "Nothing" },
]

export const RadioDemo = clientEntry(import.meta.url, function RadioDemo() {
  return () => (
    <div class="radio-demo">
      <p id="radio-demo-label" class="radio-heading">
        Notify me about
      </p>
      <RadioGroup class="radio-group" name="notify" defaultValue="mentions" aria-labelledby="radio-demo-label">
        {options.map((option) => (
          <Radio key={option.value} value={option.value} class="radio">
            <span class="radio-circle">
              <RadioIndicator class="radio-indicator" />
            </span>
            {option.label}
          </Radio>
        ))}
      </RadioGroup>
    </div>
  )
})
