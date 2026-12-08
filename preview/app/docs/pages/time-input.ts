import { TimeInputMixins } from "../../demos/public/time-input/mixins.tsx"
import { TimeInputDemo } from "../../demos/public/time-input/basic.tsx"
import { TimeInputFormats } from "../../demos/public/time-input/formats.tsx"
import { NativeTimeInputDemo } from "../../demos/public/time-input/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "A reader lists the segments with `timeInput.read()`, each `timeInput.segment({ segment, id })` on an `input` or a `span`. In a field, `field.control()` goes before `timeInput.root()`, so the field's label names the group.",
      component: TimeInputDemo,
      file: "time-input/basic.tsx",
    },
    {
      title: "Clocks and precision",
      description: "`hourCycle` on `timeInput.Context` picks a 12- or 24-hour clock, and `granularity` adds seconds. The value is always HH:mm or HH:mm:ss.",
      component: TimeInputFormats,
      file: "time-input/formats.tsx",
    },
    {
      title: "Opening hours",
      description:
        "Two time inputs, each under its own `timeInput.Context`. `timeInput.onValueChange` from both works out how long the shop is open.",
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
  notes: "Pass a `locale` when the page renders on the server, so the clock doesn't change as it hydrates. The input mixed with `timeInput.hiddenInput()` submits the value under the Context's `name`.",
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "An `<input type=\"time\">`: the browser splits the time into parts, each typed or stepped with the arrow keys, with AM and PM where the user's locale has them. The value is `HH:MM`, or `\"\"` while the time isn't whole.",
        component: NativeTimeInputDemo,
        file: "time-input/native.tsx",
      },
    ],
    styles: "time-input/native.css",
    composition: `<TimeInput />`,
    notes: "One part only: the parts of the time are the browser's, styled through its pseudo-elements, and the 12 or 24 hour clock follows the browser's locale, not a `locale` or `hourCycle` option.",
  },
})
