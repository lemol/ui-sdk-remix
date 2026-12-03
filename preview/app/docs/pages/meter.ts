import { MeterDemo } from "../../demos/public/meter/basic.tsx"
import { MeterLevels } from "../../demos/public/meter/levels.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "meter/meter.css",
  examples: [
    {
      title: "Basic",
      description: inline("`format` and `getValueLabel` make the value read as gigabytes, on screen and to screen readers. A meter shows a measurement; for how far a task has gone, use Progress."),
      component: MeterDemo,
      file: "meter/basic.tsx",
    },
    {
      title: "Levels",
      description: inline("Color the indicator by the reading, here with a data attribute the demo computes."),
      component: MeterLevels,
      file: "meter/levels.tsx",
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
