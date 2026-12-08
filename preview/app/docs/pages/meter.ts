import { MeterMixins } from "../../demos/public/meter/mixins.tsx"
import { MeterDemo } from "../../demos/public/meter/basic.tsx"
import { MeterLevels } from "../../demos/public/meter/levels.tsx"
import { inline } from "../../ui/inline.tsx"
import { NativeMeterDemo } from "../../demos/public/meter/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: inline(
        "`format` and `getValueLabel` on `meter.Context` make the value read as gigabytes, on screen and to screen readers. A small reader writes the value with `meter.read(handle).slotState(\"value\").text`. A meter shows a measurement; for how far a task has gone, use Progress.",
      ),
      component: MeterDemo,
      file: "meter/basic.tsx",
    },
    {
      title: "Levels",
      description: inline(
        "Several readings in a stack, a `meter.Context` each. Each root element gets a `data-level` the demo computes from its reading, for your styles to color the indicator by.",
      ),
      component: MeterLevels,
      file: "meter/levels.tsx",
    },
    {
      title: "Daily quota",
      description:
        "Usage against a daily quota that a button raises. The value on `meter.Context` follows the demo's state, and a `data-level` it sets recolors the indicator through `css()` as the quota fills.",
      component: MeterMixins,
      file: "meter/mixins.tsx",
    },
  ],
  composition: `<Meter value={…}>
  <MeterLabel />
  <MeterValue />
  <MeterTrack>
    <MeterIndicator />
  </MeterTrack>
</Meter>`,
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "A `<meter>` with its `<label>`. `format` is what assistive technology says for the reading, as `aria-valuetext`.",
        component: NativeMeterDemo,
        file: "meter/native.tsx",
      },
    ],
    styles: "meter/native.css",
    composition: `<Meter />`,
    notes: "One part only: the label and the reading are elements of the page, and the bar is styled through the element's pseudo-elements.",
  },
})
