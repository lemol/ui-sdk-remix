import { clientEntry, type Handle } from "remix/component"
import {
  visibleWaterfallRows,
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  type WaterfallData,
} from "ui-sdk-remix/waterfall"

const requests: WaterfallData = [
  {
    value: "document",
    label: "GET /components",
    start: 0,
    duration: 180,
    children: [
      { value: "router", label: "router.fetch", start: 4, duration: 30 },
      { value: "render", label: "render page", start: 34, duration: 140 },
    ],
  },
  { value: "css", label: "site.css", start: 190, duration: 60 },
  {
    value: "entry",
    label: "entry.ts",
    start: 195,
    duration: 90,
    children: [
      { value: "remix", label: "remix/component", start: 210, duration: 70 },
      { value: "tabs", label: "ui-sdk-remix/tabs", start: 215, duration: 55 },
    ],
  },
  { value: "font", label: "inter.woff2", start: 255, duration: 120 },
  { value: "hydrate", label: "hydrate", start: 300, duration: 45 },
]

export const WaterfallDemo = clientEntry(import.meta.url, function WaterfallDemo(handle: Handle) {
  let expanded = ["document"]
  return () => (
    <Waterfall
      class="waterfall"
      aria-label="Page load"
      items={requests}
      expanded={expanded}
      onExpandedChange={(next) => {
        expanded = next
        handle.update()
      }}
    >
      <WaterfallHeaderRow class="waterfall-header">
        <WaterfallColumnHeader class="waterfall-column">Request</WaterfallColumnHeader>
        <WaterfallColumnHeader class="waterfall-column waterfall-time">
          <WaterfallAxis class="waterfall-axis" maxTicks={4} />
          <WaterfallMark class="waterfall-mark" time={345}>
            Interactive
          </WaterfallMark>
        </WaterfallColumnHeader>
        <WaterfallColumnHeader class="waterfall-column waterfall-end">Time</WaterfallColumnHeader>
      </WaterfallHeaderRow>
      {/* Only the rows of expanded spans show, so the parent renders them from its expanded state. */}
      {visibleWaterfallRows(requests, expanded).map(({ item }) => (
        <WaterfallRow key={item.value} class="waterfall-row" value={item.value}>
          <WaterfallRowHeader class="waterfall-label">
            {item.children && <WaterfallIndicator class="waterfall-indicator" />}
            <span class="waterfall-name">{item.label}</span>
          </WaterfallRowHeader>
          <WaterfallBar class="waterfall-bar" />
          <WaterfallCell class="waterfall-cell waterfall-end">{item.duration} ms</WaterfallCell>
        </WaterfallRow>
      ))}
    </Waterfall>
  )
})
