import { clientEntry } from "remix/component"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "ui-sdk-remix/segmented-control"

export const SegmentedControlBilling = clientEntry(import.meta.url, function SegmentedControlBilling() {
  return () => (
    <SegmentedControl name="billing" defaultValue="yearly" aria-label="Billing period">
      <SegmentedControlIndicator />
      <SegmentedControlItem value="monthly">
        Monthly
      </SegmentedControlItem>
      <SegmentedControlItem value="yearly">
        Yearly −20%
      </SegmentedControlItem>
      <SegmentedControlItem value="lifetime" disabled>
        Lifetime
      </SegmentedControlItem>
    </SegmentedControl>
  )
})
