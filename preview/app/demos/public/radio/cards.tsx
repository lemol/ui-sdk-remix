import { clientEntry, type Handle } from "remix/component"
import { radioGroup } from "ui-sdk-remix/radio"

const plans = [
  { value: "hobby", name: "Hobby", price: "Free", detail: "For personal projects" },
  { value: "pro", name: "Pro", price: "$20/mo", detail: "For professionals and small teams" },
  { value: "enterprise", name: "Enterprise", price: "Custom", detail: "Contact sales", disabled: true },
]

export const RadioCards = clientEntry(import.meta.url, function RadioCards(handle: Handle) {
  let plan = "pro"
  return () => (
    <radioGroup.Context name="plan" value={plan}>
      <div
        aria-label="Plan"
        style={{ gap: "1rem", width: "min(100%, 20rem)" }}
        mix={[
          radioGroup.group(),
          radioGroup.onValueChange((event) => {
            plan = event.value as string
            handle.update()
          }),
        ]}
      >
        {plans.map((option) => (
          <radioGroup.RootContext key={option.value} value={option.value} disabled={option.disabled}>
            <label>
              <span style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <span>{option.name}</span>
                <span>{option.detail}</span>
              </span>
              <span>{option.price}</span>
              <button mix={radioGroup.root()}>
                <span mix={radioGroup.indicator()} />
              </button>
              <input mix={radioGroup.input({ value: option.value, disabled: option.disabled })} />
            </label>
          </radioGroup.RootContext>
        ))}
      </div>
    </radioGroup.Context>
  )
})
