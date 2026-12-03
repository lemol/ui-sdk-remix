import { clientEntry, type Handle } from "remix/component"
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "ui-sdk-remix/checkbox"

const toppings = [
  { value: "cheese", label: "Extra cheese" },
  { value: "mushrooms", label: "Mushrooms" },
  { value: "olives", label: "Olives" },
  { value: "peppers", label: "Peppers" },
]

function Indicator() {
  return () => (
    <CheckboxIndicator class="checkbox-indicator">
      <svg class="checkbox-check" viewBox="0 0 16 16" aria-hidden="true">
        <path d="m3.5 8.5 3 3 6-7" />
      </svg>
      <svg class="checkbox-dash" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4 8h8" />
      </svg>
    </CheckboxIndicator>
  )
}

export const CheckboxGroupDemo = clientEntry(import.meta.url, function CheckboxGroupDemo(handle: Handle) {
  let selected = ["cheese"]
  return () => (
    <div class="checkbox-stack">
      <CheckboxGroup
        class="checkbox-group"
        name="toppings"
        aria-label="Toppings"
        allValues={toppings.map((topping) => topping.value)}
        defaultValue={selected}
        onValueChange={(value) => {
          selected = value
          handle.update()
        }}
      >
        <Checkbox parent class="checkbox checkbox-option checkbox-parent">
          <Indicator />
          All toppings
        </Checkbox>
        {toppings.map((topping) => (
          <Checkbox key={topping.value} value={topping.value} class="checkbox checkbox-option">
            <Indicator />
            {topping.label}
          </Checkbox>
        ))}
      </CheckboxGroup>
      <output class="checkbox-output">{selected.length
          ? toppings
              .filter((topping) => selected.includes(topping.value))
              .map((topping) => topping.label)
              .join(", ")
          : "No toppings"}</output>
    </div>
  )
})
