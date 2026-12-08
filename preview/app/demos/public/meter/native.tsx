import { clientEntry } from "remix/component"
import { meter } from "ui-sdk-remix/meter/native"

const gigabytes = new Intl.NumberFormat("en", { style: "unit", unit: "gigabyte", maximumFractionDigits: 0 })

export const NativeMeterDemo = clientEntry(import.meta.url, function NativeMeterDemo() {
  return () => (
    <div class="meter-field" style={{ maxWidth: "20rem" }}>
      <label for="native-meter-storage">Storage</label>
      <span aria-hidden="true">{gigabytes.format(87)} of 128 GB</span>
      <meter.Context value={87} max={128} format={(value) => `${gigabytes.format(value)} of 128 GB used`}>
        {/* The track and its filled part are the <meter> element's own. */}
        <meter id="native-meter-storage" mix={meter.root()} />
      </meter.Context>
    </div>
  )
})
