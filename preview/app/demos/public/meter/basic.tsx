import { clientEntry } from "remix/component"
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "ui-sdk-remix/meter"

export const MeterDemo = clientEntry(import.meta.url, function MeterDemo() {
  return () => (
    <Meter
      style={{ maxWidth: "20rem" }}
      value={87}
      max={128}
      format={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 0 }}
      getValueLabel={(_value, details) => `${details.formatted} of 128 GB used`}
    >
      <MeterLabel>Storage</MeterLabel>
      <MeterValue>{(state) => `${state.text} of 128 GB`}</MeterValue>
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  )
})
