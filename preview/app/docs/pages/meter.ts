import { MeterMixins } from "../../demos/public/meter/mixins.tsx"
import { MeterDemo } from "../../demos/public/meter/basic.tsx"
import { MeterLevels } from "../../demos/public/meter/levels.tsx"
import { inline } from "../../ui/inline.tsx"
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
})
