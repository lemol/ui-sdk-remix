import { CalendarMixins } from "../../demos/public/calendar/mixins.tsx"
import { CalendarDemo } from "../../demos/public/calendar/basic.tsx"
import { CalendarRange } from "../../demos/public/calendar/range.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "A `table` mixed with `calendar.grid()` under `calendar.GridContext`, its weeks rendered by a reader made with `calendar.read()`: a `calendar.day({ value })` cell for each date. The heading is a reader too, and `calendar.onValueChange` shows the day picked.",
      component: CalendarDemo,
      file: "calendar/basic.tsx",
    },
    {
      title: "Range over two months",
      description: "With `mode=\"range\"`, the first press picks the start and the second the end, previewed on hover. `months={2}` shows two grids, each a `calendar.GridContext` with its `offset` and an `id`, and the ids of each grid's rows keep the two apart.",
      component: CalendarRange,
      file: "calendar/range.tsx",
    },
    {
      title: "Days off, with month and year selects",
      description:
        "With `mode=\"multiple\"`, each press adds or removes a day; weekends are `unavailable`. `calendar.monthSelect()` and `calendar.yearSelect()` on native selects jump months, with options from a `calendar.read()` reader, and `calendar.onValueChange` lists the days picked.",
      component: CalendarMixins,
      file: "calendar/mixins.tsx",
    },
  ],
  composition: `<Calendar>
  <CalendarPrevious />
  <CalendarHeading />
  <CalendarNext />
  <CalendarGrid>
    <CalendarWeekdays />
    <CalendarWeeks />
  </CalendarGrid>
</Calendar>`,
  keyboard: [
    ["ArrowLeft ArrowRight", "Moves to the previous or next day."],
    ["ArrowUp ArrowDown", "Moves to the same day in the previous or next week."],
    ["Home End", "Moves to the start or end of the week."],
    ["PageUp PageDown", "Moves to the same day in the previous or next month; with Shift, year."],
    ["Enter Space", "Picks the focused day."],
  ],
  notes: [
    "The grid's weeks change with the month, so a reader renders them: `calendar.read(handle).slotState(\"grid\", { offset })` gives its weekdays and weeks, and the reader renders again when they change.",
    "Give it a `locale` on pages rendered on the server: the server and the browser can default to different languages, and the grid's labels would change as it hydrates.",
  ],
})
