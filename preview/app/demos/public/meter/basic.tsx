import { clientEntry, type Handle } from "remix/component"
import { meter } from "ui-sdk-remix/meter"

/** The reading as text, formatted by the meter's `format`, read from the nearest meter. */
function UsedText(handle: Handle) {
  return () => `${meter.read(handle).slotState("value").text} of 128 GB`
}

export const MeterDemo = clientEntry(import.meta.url, function MeterDemo() {
  return () => (
    <meter.Context
      value={87}
      max={128}
      format={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 0 }}
      getValueLabel={(_value, details) => `${details.formatted} of 128 GB used`}
    >
      <div style={{ maxWidth: "20rem" }} mix={meter.root()}>
        <span mix={meter.label()}>Storage</span>
        <span mix={meter.value()}>
          <UsedText />
        </span>
        <div mix={meter.track()}>
          <div mix={meter.indicator()} />
        </div>
      </div>
    </meter.Context>
  )
})
