import { DatePickerMixins } from "../../demos/public/date-picker/mixins.tsx"
import { DatePickerDemo } from "../../demos/public/date-picker/basic.tsx"
import { DatePickerRange } from "../../demos/public/date-picker/range.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "Your own input, trigger and popup mixed with `datePicker.input()`, `datePicker.trigger()` and `datePicker.content()`. The popup's grid is rendered by a `datePicker.read()` reader, with a `datePicker.day({ value })` cell per date. In a field, `field.control()` goes before `datePicker.input()`, and `datePicker.hint()` shows the format to type.",
      component: DatePickerDemo,
      file: "date-picker/basic.tsx",
    },
    {
      title: "Range with presets",
      description:
        "With `mode=\"range\"` there's an input for each end, `datePicker.input({ id: \"start\" })` and `datePicker.input({ end: true, id: \"end\" })`, and `startName` and `endName` submit them as two fields through two hidden inputs. `datePicker.preset({ value })` picks a ready-made range.",
      component: DatePickerRange,
      file: "date-picker/range.tsx",
    },
    {
      title: "Reminder, with shortcuts",
      description:
        "A single date from today on: `datePicker.preset()` shortcuts above the grid, a `datePicker.clear()` button in the field, and `datePicker.onValueChange` and `datePicker.onOpenChange` reporting back.",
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
    "The calendar's slots are the picker's own, `datePicker.grid()`, `datePicker.day()` and the rest, so a picker needs only `ui-sdk-remix/date-picker`.",
  ],
})
