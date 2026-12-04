import { DateInputMixins } from "../../demos/public/date-input/mixins.tsx"
import { DateInputDemo } from "../../demos/public/date-input/basic.tsx"
import { DateInputLocales } from "../../demos/public/date-input/locales.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: DateInputDemo, file: "date-input/basic.tsx" },
    {
      title: "Locales",
      description: "The segments follow the locale's order and separators, while the value stays an ISO date.",
      component: DateInputLocales,
      file: "date-input/locales.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A date and time in a form, on your own element mixed with `dateInput.root()`, its segments listed by `dateInput.read()`, each `dateInput.segment({ segment, id })` on your own `input` or `span`. `dateInput.hiddenInput()` gives the form its value, `[data-invalid]` styles the hint before `min`, and `dateInput.onValueChange` reports each change with its reason.",
      component: DateInputMixins,
      file: "date-input/mixins.tsx",
    },
  ],
  composition: `<DateInput>
  {/* Without children, it renders a DateInputSegment per part. */}
  <DateInputSegment />
</DateInput>`,
  keyboard: [
    ["0-9", "Types into the focused segment, and moves on once it's full."],
    ["ArrowUp ArrowDown", "Steps the focused segment's value."],
    ["ArrowLeft ArrowRight", "Moves between segments."],
    ["Backspace", "Clears the focused segment."],
  ],
  notes:
    "Pass a `locale` when the page renders on the server, so the segments' order doesn't change as it hydrates. The hidden input carries the ISO date to the form.",
})
