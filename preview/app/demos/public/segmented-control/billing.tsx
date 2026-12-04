import { clientEntry } from "remix/component"
import { segmentedControl } from "ui-sdk-remix/segmented-control"

const periods = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly −20%" },
  { value: "lifetime", label: "Lifetime", disabled: true },
]

export const SegmentedControlBilling = clientEntry(import.meta.url, function SegmentedControlBilling() {
  return () => (
    <segmentedControl.Context name="billing" defaultValue="yearly">
      <div aria-label="Billing period" mix={segmentedControl.root()}>
        <span mix={segmentedControl.indicator()} />
        {periods.map((period) => (
          <segmentedControl.ItemContext key={period.value} value={period.value} disabled={period.disabled}>
            <button mix={segmentedControl.item()}>{period.label}</button>
            <input mix={segmentedControl.input({ value: period.value, disabled: period.disabled })} />
          </segmentedControl.ItemContext>
        ))}
      </div>
    </segmentedControl.Context>
  )
})
