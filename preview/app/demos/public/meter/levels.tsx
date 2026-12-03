import { clientEntry } from "remix/component"
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "ui-sdk-remix/meter"

const usage = [
  { label: "CPU", value: 32 },
  { label: "Memory", value: 71 },
  { label: "Disk", value: 94 },
]

/** The level a reading counts as, to color it. */
const level = (value: number) => (value >= 90 ? "critical" : value >= 70 ? "high" : "ok")

export const MeterLevels = clientEntry(import.meta.url, function MeterLevels() {
  return () => (
    <div class="meter-stack">
      {usage.map((item) => (
        <Meter key={item.label} class="meter" data-level={level(item.value)} value={item.value}>
          <div class="meter-header">
            <MeterLabel class="meter-label">{item.label}</MeterLabel>
            <MeterValue class="meter-value" />
          </div>
          <MeterTrack class="meter-track">
            <MeterIndicator class="meter-indicator" />
          </MeterTrack>
        </Meter>
      ))}
    </div>
  )
})
