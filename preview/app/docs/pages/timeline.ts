import { TimelineMixins } from "../../demos/public/timeline/mixins.tsx"
import { TimelineDemo } from "../../demos/public/timeline/basic.tsx"
import { TimelineHorizontal } from "../../demos/public/timeline/horizontal.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "timeline/timeline.css",
  examples: [
    {
      title: "Basic",
      description: inline(
        "Each event is a `timeline.ItemContext` with a `value` and a `status`, which the item, marker, connector, title, time and description mixins inside read. The status puts `data-complete`, `data-current` or `data-upcoming` on those parts. Focus an event and move with the arrow keys.",
      ),
      component: TimelineDemo,
      file: "timeline/basic.tsx",
    },
    {
      title: "Horizontal",
      description: inline("With `orientation=\"horizontal\"` on `timeline.Context`, Left and Right move between events."),
      component: TimelineHorizontal,
      file: "timeline/horizontal.tsx",
    },
    {
      title: "Activity feed",
      description:
        "A project's activity as a `feed`, so each event is an article with its place in the set. Loading older events sets `busy` on `timeline.Context`, which screen readers wait for, and the events have no status.",
      component: TimelineMixins,
      file: "timeline/mixins.tsx",
    },
  ],
  composition: `<Timeline>
  <TimelineItem status="…">
    <TimelineMarker />
    <TimelineConnector />
    <TimelineTitle />
    <TimelineTime dateTime="…" />
    <TimelineDescription />
  </TimelineItem>
</Timeline>`,
  keyboard: [
    ["ArrowDown ArrowUp", "Moves focus to the next or previous event, in a vertical timeline."],
    ["ArrowRight ArrowLeft", "Moves focus to the next or previous event, in a horizontal timeline."],
    ["Home End", "Moves focus to the first or last event."],
  ],
})
