import { SegmentedControlDemo } from "../../demos/public/segmented-control/basic.tsx"
import { SegmentedControlBilling } from "../../demos/public/segmented-control/billing.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "segmented-control/segmented-control.css",
  examples: [
    { title: "Basic", component: SegmentedControlDemo, file: "segmented-control/basic.tsx" },
    {
      title: "Pills and a disabled item",
      description: "Uncontrolled with defaultValue. A disabled item is skipped by the arrow keys.",
      component: SegmentedControlBilling,
      file: "segmented-control/billing.tsx",
    },
  ],
  composition: `<SegmentedControl>
  <SegmentedControlIndicator />
  <SegmentedControlItem value="…" />
</SegmentedControl>`,
  keyboard: [
    ["ArrowRight ArrowLeft", "Selects the next or previous item."],
    ["Home End", "Selects the first or last item."],
  ],
})
