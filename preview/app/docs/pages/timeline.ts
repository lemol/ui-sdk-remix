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
      description: inline("Each item's `status` puts `data-complete`, `data-current` or `data-upcoming` on its parts. Focus an event and move with the arrow keys."),
      component: TimelineDemo,
      file: "timeline/basic.tsx",
    },
    {
      title: "Horizontal",
      description: inline("With `orientation=\"horizontal\"`, Left and Right move between events."),
      component: TimelineHorizontal,
      file: "timeline/horizontal.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A project's activity as a `feed`: each event is a `timeline.ItemContext` whose `value` the marker, connector, title, time and description mixins inside read. Loading older events sets `busy` on `timeline.Context`, and the arrow keys move between events.",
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
