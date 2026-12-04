import { clientEntry, type Handle } from "remix/component"
import { checkbox, checkboxGroup } from "ui-sdk-remix/checkbox"

const toppings = [
  { value: "cheese", label: "Extra cheese" },
  { value: "mushrooms", label: "Mushrooms" },
  { value: "olives", label: "Olives" },
  { value: "peppers", label: "Peppers" },
]

const stack = { display: "flex", flexDirection: "column", gap: "0.5rem" } as const

/** A checkbox that joins the nearest checkbox group: `group` hands it the group's api. */
function GroupCheckbox(handle: Handle<{ value?: string; parent?: boolean; label: string }>) {
  let group: (() => ReturnType<typeof checkboxGroup.read>["api"]) | undefined
  return () => {
    const view = checkboxGroup.read(handle)
    group ??= () => view.api
    const { value, parent, label } = handle.props
    return (
      <label>
        <checkbox.Context value={value} parent={parent} group={group}>
          <button mix={checkbox.root()}>
            <span mix={checkbox.indicator()} />
          </button>
          {!parent && <input mix={checkbox.input()} />}
        </checkbox.Context>
        {label}
      </label>
    )
  }
}

export const CheckboxGroupDemo = clientEntry(import.meta.url, function CheckboxGroupDemo(handle: Handle) {
  let selected = ["cheese"]
  return () => (
    <div style={{ ...stack, gap: "1rem" }}>
      <checkboxGroup.Context
        name="toppings"
        allValues={toppings.map((topping) => topping.value)}
        defaultValue={selected}
      >
        <div
          style={stack}
          aria-label="Toppings"
          mix={[
            checkboxGroup.group(),
            checkboxGroup.onValueChange((event) => {
              selected = event.value
              handle.update()
            }),
          ]}
        >
          <GroupCheckbox parent label="All toppings" />
          <div style={{ ...stack, paddingInlineStart: "1.5rem" }}>
            {toppings.map((topping) => (
              <GroupCheckbox key={topping.value} value={topping.value} label={topping.label} />
            ))}
          </div>
          <input mix={checkboxGroup.groupInput()} />
        </div>
      </checkboxGroup.Context>
      <output>
        {selected.length
          ? toppings
              .filter((topping) => selected.includes(topping.value))
              .map((topping) => topping.label)
              .join(", ")
          : "No toppings"}
      </output>
    </div>
  )
})
