import { DateInputMixins } from "../../demos/public/date-input/mixins.tsx"
import { DateInputDemo } from "../../demos/public/date-input/basic.tsx"
import { DateInputLocales } from "../../demos/public/date-input/locales.tsx"
import { NativeDateInputDemo } from "../../demos/public/date-input/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "A reader lists the segments with `dateInput.read()`, each `dateInput.segment({ segment, id })` on an `input` or a `span`. In a field, `field.control()` goes before `dateInput.root()`, so the field's label and description name the group.",
      component: DateInputDemo,
      file: "date-input/basic.tsx",
    },
    {
      title: "Locales",
      description: "The segments the reader lists follow the `locale`'s order and separators, while the value stays an ISO date.",
      component: DateInputLocales,
      file: "date-input/locales.tsx",
    },
    {
      title: "Date and time in a form",
      description:
        "With `granularity=\"minute\"` in a `form`: `dateInput.hiddenInput()` gives the form its value, `[data-invalid]` styles the hint before `min`, and `dateInput.onValueChange` reports each change with its reason.",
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
    "Pass a `locale` when the page renders on the server, so the segments' order doesn't change as it hydrates. The input mixed with `dateInput.hiddenInput()` carries the ISO date to the form, under the Context's `name`.",
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "An `<input type=\"date\">`: the browser splits the date into parts, each typed or stepped with the arrow keys, in the user's locale. The value is `YYYY-MM-DD`, or `\"\"` while the date isn't whole.",
        component: NativeDateInputDemo,
        file: "date-input/native.tsx",
      },
    ],
    styles: "date-input/native.css",
    composition: `<DateInput />`,
    notes: [
      "One part only: the parts of the date are the browser's, styled through its pseudo-elements, and their order and language follow the browser's locale, not a `locale` option.",
      "The stylesheet takes the browser's calendar button away, to look like the date input built on core. Without that rule the input opens the browser's calendar.",
    ],
  },
})
