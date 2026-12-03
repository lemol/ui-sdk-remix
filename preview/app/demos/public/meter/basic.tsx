import { clientEntry } from "remix/component"
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "ui-sdk-remix/meter"

export const MeterDemo = clientEntry(import.meta.url, function MeterDemo() {
  return () => (
    <Meter
      class="meter"
      value={87}
      max={128}
      format={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 0 }}
      getValueLabel={(_value, details) => `${details.formatted} of 128 GB used`}
    >
      <div class="meter-header">
        <MeterLabel class="meter-label">Storage</MeterLabel>
        <MeterValue class="meter-value">{(state) => `${state.text} of 128 GB`}</MeterValue>
      </div>
      <MeterTrack class="meter-track">
        <MeterIndicator class="meter-indicator" />
      </MeterTrack>
    </Meter>
  )
})
