import { clientEntry, type Handle } from "remix/component"
import { visibleWaterfallRows, waterfall, type WaterfallData, type WaterfallDataItem } from "ui-sdk-remix/waterfall"

const trace: WaterfallData = [
  {
    value: "request",
    label: "POST /api/orders",
    start: 0,
    duration: 420,
    children: [
      { value: "auth", label: "verify session", start: 6, duration: 38 },
      {
        value: "handler",
        label: "createOrder",
        start: 50,
        duration: 340,
        children: [
          { value: "stock", label: "SELECT stock", start: 58, duration: 64 },
          { value: "payment", label: "charge card", start: 130, duration: 210 },
          { value: "insert", label: "INSERT order", start: 345, duration: 36 },
        ],
      },
      { value: "email", label: "queue email", start: 395, duration: 18 },
    ],
  },
]

/** Finds a span by its value, anywhere in the trace. */
function find(items: readonly WaterfallDataItem[], value: string | null): WaterfallDataItem | undefined {
  for (const item of items) {
    if (item.value === value) return item
    const found = item.children && find(item.children, value)
    if (found) return found
  }
}

/** The axis's ticks, read from the nearest waterfall. */
function Ticks(handle: Handle) {
  return () =>
    waterfall.read(handle).slotState("axis", { maxTicks: 4 }).ticks.map((tick) => (
      <span key={tick.time} mix={waterfall.tick({ time: tick.time })}>
        {tick.label}
      </span>
    ))
}

/** The rows that show: the top span, and the children of every expanded one. */
function Rows(handle: Handle) {
  return () =>
    visibleWaterfallRows(trace, waterfall.read(handle).state.expanded).map(({ item }) => (
      <waterfall.RowContext key={item.value} value={item.value}>
        <div mix={waterfall.row()}>
          <div mix={waterfall.rowHeader()}>
            {item.children && <span mix={waterfall.indicator()} />}
            <span>{item.label}</span>
          </div>
          <div mix={waterfall.bar()} />
          <div mix={waterfall.cell({ id: "duration" })}>{item.duration} ms</div>
        </div>
      </waterfall.RowContext>
    ))
}

export const WaterfallMixins = clientEntry(import.meta.url, function WaterfallMixins(handle: Handle) {
  let selected: WaterfallDataItem | undefined

  return () => (
    <div style={{ display: "grid", gap: "0.75rem", width: "min(100%, 40rem)" }}>
      <waterfall.Context items={trace} defaultExpanded={["request", "handler"]}>
        <div
          aria-label="Order request trace"
          mix={[
            waterfall.root(),
            waterfall.onValueChange((event) => {
              selected = find(trace, event.value as string | null)
              handle.update()
            }),
          ]}
        >
          <div mix={waterfall.headerRow()}>
            <div mix={waterfall.columnHeader()}>Span</div>
            <div mix={waterfall.columnHeader()}>
              <div mix={waterfall.axis({ maxTicks: 4 })}>
                <Ticks />
              </div>
            </div>
            <div mix={waterfall.columnHeader()}>Took</div>
          </div>
          <Rows />
        </div>
      </waterfall.Context>
      <small aria-live="polite">
        {selected
          ? `${selected.label}: starts at ${selected.start} ms, takes ${selected.duration} ms`
          : "Click a span, or press Enter on it, to select it."}
      </small>
    </div>
  )
})
