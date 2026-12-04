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
    <div style={{ display: "grid", gap: "1.25rem", width: "min(100%, 20rem)" }}>
      {usage.map((item) => (
        <Meter key={item.label} data-level={level(item.value)} value={item.value}>
          <MeterLabel>{item.label}</MeterLabel>
          <MeterValue />
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      ))}
    </div>
  )
})
