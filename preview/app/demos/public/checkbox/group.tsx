import { clientEntry, type Handle } from "remix/component"
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "ui-sdk-remix/checkbox"

const toppings = [
  { value: "cheese", label: "Extra cheese" },
  { value: "mushrooms", label: "Mushrooms" },
  { value: "olives", label: "Olives" },
  { value: "peppers", label: "Peppers" },
]

const stack = { display: "flex", flexDirection: "column", gap: "0.5rem" } as const

export const CheckboxGroupDemo = clientEntry(import.meta.url, function CheckboxGroupDemo(handle: Handle) {
  let selected = ["cheese"]
  return () => (
    <div style={{ ...stack, gap: "1rem" }}>
      <CheckboxGroup
        style={stack}
        name="toppings"
        aria-label="Toppings"
        allValues={toppings.map((topping) => topping.value)}
        defaultValue={selected}
        onValueChange={(value) => {
          selected = value
          handle.update()
        }}
      >
        <label>
          <Checkbox parent>
            <CheckboxIndicator />
          </Checkbox>
          All toppings
        </label>
        <div style={{ ...stack, paddingInlineStart: "1.5rem" }}>
          {toppings.map((topping) => (
            <label key={topping.value}>
              <Checkbox value={topping.value}>
                <CheckboxIndicator />
              </Checkbox>
              {topping.label}
            </label>
          ))}
        </div>
      </CheckboxGroup>
      <output>{selected.length
          ? toppings
              .filter((topping) => selected.includes(topping.value))
              .map((topping) => topping.label)
              .join(", ")
          : "No toppings"}</output>
    </div>
  )
})
