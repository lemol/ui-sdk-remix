import { clientEntry, type Handle } from "remix/component"
import { meter } from "ui-sdk-remix/meter"

const usage = [
  { label: "CPU", value: 32 },
  { label: "Memory", value: 71 },
  { label: "Disk", value: 94 },
]

/** The level a reading counts as, to color it. */
const level = (value: number) => (value >= 90 ? "critical" : value >= 70 ? "high" : "ok")

/** The reading as text, read from the nearest meter. */
function ValueText(handle: Handle) {
  return () => meter.read(handle).slotState("value").text
}

export const MeterLevels = clientEntry(import.meta.url, function MeterLevels() {
  return () => (
    <div style={{ display: "grid", gap: "1.25rem", width: "min(100%, 20rem)" }}>
      {usage.map((item) => (
        <meter.Context key={item.label} value={item.value}>
          <div data-level={level(item.value)} mix={meter.root()}>
            <span mix={meter.label()}>{item.label}</span>
            <span mix={meter.value()}>
              <ValueText />
            </span>
            <div mix={meter.track()}>
              <div mix={meter.indicator()} />
            </div>
          </div>
        </meter.Context>
      ))}
    </div>
  )
})
