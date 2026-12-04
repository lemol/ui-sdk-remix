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
      name="plan"
      aria-label="Plan"
      style={{ gap: "1rem", width: "min(100%, 20rem)" }}
      value={plan}
      onValueChange={(value) => {
        plan = value as string
        handle.update()
      }}
    >
      {plans.map((option) => (
        <label key={option.value}>
          <span style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <span>{option.name}</span>
            <span>{option.detail}</span>
          </span>
          <span>{option.price}</span>
          <Radio value={option.value} disabled={option.disabled}>
            <RadioIndicator />
          </Radio>
        </label>
      ))}
    </RadioGroup>
  )
})
