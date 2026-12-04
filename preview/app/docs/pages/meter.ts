import { MeterMixins } from "../../demos/public/meter/mixins.tsx"
import { MeterDemo } from "../../demos/public/meter/basic.tsx"
import { MeterLevels } from "../../demos/public/meter/levels.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: inline("`format` and `getValueLabel` make the value read as gigabytes, on screen and to screen readers. A meter shows a measurement; for how far a task has gone, use Progress."),
      component: MeterDemo,
      file: "meter/basic.tsx",
    },
    {
      title: "Levels",
      description: inline("Several readings in a stack. Each meter gets a `data-level` the demo computes from its reading, for your styles to color the indicator by."),
      component: MeterLevels,
      file: "meter/levels.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Usage against a daily quota, with `meter.root()`, `meter.track()` and `meter.indicator()` on your own elements. `meter.read()` in a small reader writes the formatted value, and a `data-level` the demo sets recolors the indicator through `css()`.",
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
