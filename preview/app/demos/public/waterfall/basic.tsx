import { clientEntry, type Handle } from "remix/component"
import { visibleWaterfallRows, waterfall, type WaterfallData } from "ui-sdk-remix/waterfall"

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

/** The axis's ticks at round times, read from the nearest waterfall. */
function Ticks(handle: Handle) {
  return () =>
    waterfall.read(handle).slotState("axis", { maxTicks: 4 }).ticks.map((tick) => (
      <span key={tick.time} mix={waterfall.tick({ time: tick.time })}>
        {tick.label}
      </span>
    ))
}

export const WaterfallDemo = clientEntry(import.meta.url, function WaterfallDemo(handle: Handle) {
  let expanded = ["document"]
  return () => (
    <waterfall.Context
      items={requests}
      expanded={expanded}
      onExpandedChange={(next) => {
        expanded = next
        handle.update()
      }}
    >
      <div aria-label="Page load" mix={waterfall.root()}>
        <div mix={waterfall.headerRow()}>
          <div mix={waterfall.columnHeader()}>Request</div>
          <div mix={waterfall.columnHeader()}>
            <div mix={waterfall.axis({ maxTicks: 4 })}>
              <Ticks />
            </div>
            <span mix={waterfall.mark({ time: 345 })}>Interactive</span>
          </div>
          <div mix={waterfall.columnHeader()}>Time</div>
        </div>
        {/* Only the rows of expanded spans show, so the parent renders them from its expanded state. */}
        {visibleWaterfallRows(requests, expanded).map(({ item }) => (
          <div key={item.value} mix={waterfall.row({ value: item.value })}>
            <div mix={waterfall.rowHeader({ value: item.value })}>
              {item.children && <span mix={waterfall.indicator({ value: item.value })} />}
              <span>{item.label}</span>
            </div>
            <div mix={waterfall.bar({ value: item.value })} />
            <div mix={waterfall.cell({ value: item.value })}>{item.duration} ms</div>
          </div>
        ))}
      </div>
    </waterfall.Context>
  )
})
