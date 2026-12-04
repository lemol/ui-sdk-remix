import { DatePickerMixins } from "../../demos/public/date-picker/mixins.tsx"
import { DatePickerDemo } from "../../demos/public/date-picker/basic.tsx"
import { DatePickerRange } from "../../demos/public/date-picker/range.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: DatePickerDemo, file: "date-picker/basic.tsx" },
    {
      title: "Range with presets",
      description:
        "With mode=\"range\" there's an input for each end, and startName and endName submit them as two fields. DatePickerPreset picks a ready-made range.",
      component: DatePickerRange,
      file: "date-picker/range.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A reminder date on your own input, buttons, hint and popup, mixed with `datePicker.input()`, `datePicker.clear()`, `datePicker.trigger()` and `datePicker.content()`. The popup adds `datePicker.preset()` shortcuts above a grid a `datePicker.read()` reader renders, and `datePicker.onValueChange` and `datePicker.onOpenChange` report back.",
      component: DatePickerMixins,
      file: "date-picker/mixins.tsx",
    },
  ],
  composition: `<DatePicker>
  <DatePickerInput />
  <DatePickerTrigger />
  <DatePickerContent>
    <CalendarPrevious />
    <CalendarHeading />
    <CalendarNext />
    <CalendarGrid />
  </DatePickerContent>
</DatePicker>`,
  keyboard: [
    ["ArrowDown", "In the input, opens the calendar."],
    ["Enter", "In the input, takes the typed date; in the calendar, picks the focused day."],
    ["Escape", "Closes the calendar and returns focus to the input."],
    ["ArrowLeft ArrowRight ArrowUp ArrowDown", "Moves between days in the calendar."],
  ],
  notes: [
    "The content renders where you write it and opens in the browser's top layer, so no portal is needed; pass `container` to render it elsewhere.",
    "The calendar's parts come from the same entry, so a picker needs only `ui-sdk-remix/date-picker`.",
  ],
})
