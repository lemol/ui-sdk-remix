import { TimeInputMixins } from "../../demos/public/time-input/mixins.tsx"
import { TimeInputDemo } from "../../demos/public/time-input/basic.tsx"
import { TimeInputFormats } from "../../demos/public/time-input/formats.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: TimeInputDemo, file: "time-input/basic.tsx" },
    {
      title: "Clocks and precision",
      description: "hourCycle picks a 12- or 24-hour clock, and granularity adds seconds. The value is always HH:mm or HH:mm:ss.",
      component: TimeInputFormats,
      file: "time-input/formats.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Two time inputs, each under its own `timeInput.Context` on an element mixed with `timeInput.root()`, their segments listed by `timeInput.read()`, each `timeInput.segment({ segment, id })` on your own `input` or `span`. `timeInput.onValueChange` from both works out how long the shop is open.",
      component: TimeInputMixins,
      file: "time-input/mixins.tsx",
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
