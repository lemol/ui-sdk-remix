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
      aria-label="Page load"
      items={requests}
      expanded={expanded}
      onExpandedChange={(next) => {
        expanded = next
        handle.update()
      }}
    >
      <WaterfallHeaderRow>
        <WaterfallColumnHeader>Request</WaterfallColumnHeader>
        <WaterfallColumnHeader>
          <WaterfallAxis maxTicks={4} />
          <WaterfallMark time={345}>Interactive</WaterfallMark>
        </WaterfallColumnHeader>
        <WaterfallColumnHeader>Time</WaterfallColumnHeader>
      </WaterfallHeaderRow>
      {/* Only the rows of expanded spans show, so the parent renders them from its expanded state. */}
      {visibleWaterfallRows(requests, expanded).map(({ item }) => (
        <WaterfallRow key={item.value} value={item.value}>
          <WaterfallRowHeader>
            {item.children && <WaterfallIndicator />}
            <span>{item.label}</span>
          </WaterfallRowHeader>
          <WaterfallBar />
          <WaterfallCell>{item.duration} ms</WaterfallCell>
        </WaterfallRow>
      ))}
    </Waterfall>
  )
})
