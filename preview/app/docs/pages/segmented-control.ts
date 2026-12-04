import { SegmentedControlMixins } from "../../demos/public/segmented-control/mixins.tsx"
import { SegmentedControlDemo } from "../../demos/public/segmented-control/basic.tsx"
import { SegmentedControlBilling } from "../../demos/public/segmented-control/billing.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: SegmentedControlDemo, file: "segmented-control/basic.tsx" },
    {
      title: "A disabled item",
      description: "Uncontrolled with defaultValue. A disabled item is skipped by the arrow keys.",
      component: SegmentedControlBilling,
      file: "segmented-control/billing.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Buttons made segments by `segmentedControl.item({ value })`, each followed by its native `segmentedControl.input()`, and an indicator that follows the pointer with `segmentedControl.indicator({ followHover: true })`. `segmentedControl.onValueChange()` sets the list's density.",
      component: SegmentedControlMixins,
      file: "segmented-control/mixins.tsx",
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
