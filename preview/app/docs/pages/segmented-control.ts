import { SegmentedControlMixins } from "../../demos/public/segmented-control/mixins.tsx"
import { SegmentedControlDemo } from "../../demos/public/segmented-control/basic.tsx"
import { SegmentedControlBilling } from "../../demos/public/segmented-control/billing.tsx"
import { NativeSegmentedControlDemo } from "../../demos/public/segmented-control/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "A button made a segment by `segmentedControl.item()` in its `segmentedControl.ItemContext`, with a native radio after it for forms, and an indicator that slides to the selected one. The value is controlled through `segmentedControl.onValueChange()`.",
      component: SegmentedControlDemo,
      file: "segmented-control/basic.tsx",
    },
    {
      title: "A disabled item",
      description: "Uncontrolled with defaultValue. An item disabled through its `segmentedControl.ItemContext` is skipped by the arrow keys.",
      component: SegmentedControlBilling,
      file: "segmented-control/billing.tsx",
    },
    {
      title: "Density, with an indicator that follows the pointer",
      description:
        "`segmentedControl.indicator({ followHover: true })` slides under the segment the pointer is over, and back to the selected one. `segmentedControl.onValueChange()` sets the list's density.",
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
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "A `<fieldset>` of radios, each inside the label that is its segment. `segmentedControl.onValueChange()` hears each change, with its reason.",
        component: NativeSegmentedControlDemo,
        file: "segmented-control/native.tsx",
      },
    ],
    styles: "segmented-control/native.css",
    composition: `<SegmentedControl>
  <label>
    <input type="radio" />
  </label>
</SegmentedControl>`,
    notes: "There's no Indicator part that slides between segments: the checked segment takes its look in place.",
  },
})
