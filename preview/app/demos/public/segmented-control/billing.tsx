import { clientEntry } from "remix/component"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "ui-sdk-remix/segmented-control"

export const SegmentedControlBilling = clientEntry(import.meta.url, function SegmentedControlBilling() {
  return () => (
    <SegmentedControl class="segmented segmented-pill" name="billing" defaultValue="yearly" aria-label="Billing period">
      <SegmentedControlIndicator class="segmented-indicator" />
      <SegmentedControlItem value="monthly" class="segmented-item">
        Monthly
      </SegmentedControlItem>
      <SegmentedControlItem value="yearly" class="segmented-item">
        Yearly <span class="segmented-badge">−20%</span>
      </SegmentedControlItem>
      <SegmentedControlItem value="lifetime" disabled class="segmented-item">
        Lifetime
      </SegmentedControlItem>
    </SegmentedControl>
  )
})
