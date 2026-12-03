import { clientEntry, type Handle } from "remix/component"
import { Radio, RadioGroup, RadioIndicator } from "ui-sdk-remix/radio"

const plans = [
  { value: "hobby", name: "Hobby", price: "Free", detail: "For personal projects" },
  { value: "pro", name: "Pro", price: "$20/mo", detail: "For professionals and small teams" },
  { value: "enterprise", name: "Enterprise", price: "Custom", detail: "Contact sales", disabled: true },
]

export const RadioCards = clientEntry(import.meta.url, function RadioCards(handle: Handle) {
  let plan = "pro"
  return () => (
    <RadioGroup
      class="radio-cards"
      name="plan"
      aria-label="Plan"
      value={plan}
      onValueChange={(value) => {
        plan = value as string
        handle.update()
      }}
    >
      {plans.map((option) => (
        <Radio key={option.value} value={option.value} disabled={option.disabled} class="radio-card">
          <span class="radio-card-text">
            <span class="radio-card-name">{option.name}</span>
            <span class="radio-card-detail">{option.detail}</span>
          </span>
          <span class="radio-card-price">{option.price}</span>
          <span class="radio-circle">
            <RadioIndicator class="radio-indicator" />
          </span>
        </Radio>
      ))}
    </RadioGroup>
  )
})
