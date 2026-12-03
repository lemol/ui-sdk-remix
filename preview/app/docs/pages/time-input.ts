import { TimeInputDemo } from "../../demos/public/time-input/basic.tsx"
import { TimeInputFormats } from "../../demos/public/time-input/formats.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "time-input/time-input.css",
  examples: [
    { title: "Basic", component: TimeInputDemo, file: "time-input/basic.tsx" },
    {
      title: "Clocks and precision",
      description: "hourCycle picks a 12- or 24-hour clock, and granularity adds seconds. The value is always HH:mm or HH:mm:ss.",
      component: TimeInputFormats,
      file: "time-input/formats.tsx",
    },
  ],
  composition: `<TimeInput>
  {/* Without children, it renders a TimeInputSegment per part. */}
  <TimeInputSegment />
</TimeInput>`,
  keyboard: [
    ["0-9", "Types into the focused segment, and moves on once it's full."],
    ["ArrowUp ArrowDown", "Steps the focused segment's value."],
    ["ArrowLeft ArrowRight", "Moves between segments."],
    ["A P", "Sets AM or PM in the day-period segment."],
  ],
  notes: "Pass a `locale` when the page renders on the server, so the clock doesn't change as it hydrates.",
})
