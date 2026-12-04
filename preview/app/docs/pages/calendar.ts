import { CalendarMixins } from "../../demos/public/calendar/mixins.tsx"
import { CalendarDemo } from "../../demos/public/calendar/basic.tsx"
import { CalendarRange } from "../../demos/public/calendar/range.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: CalendarDemo, file: "calendar/basic.tsx" },
    {
      title: "Range over two months",
      description: "With mode=\"range\", the first press picks the start and the second the end, previewed on hover. months={2} shows two grids, each given its offset.",
      component: CalendarRange,
      file: "calendar/range.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A multiple-date calendar built from your own `table`, `select`s and buttons: `calendar.monthSelect()` and `calendar.yearSelect()` jump months, a reader made with `calendar.read()` renders the grid's weeks with `calendar.day()` cells, and `calendar.onValueChange` lists the days picked.",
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
    "Without children, `Calendar` renders its header and grids itself.",
    "Give it a `locale` on pages rendered on the server: the server and the browser can default to different languages, and the grid's labels would change as it hydrates.",
  ],
})
