import { clientEntry, css, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"
import { meter } from "ui-sdk-remix/meter"

const quota = 1000

const indicator = css({
  transition: "width 200ms",
  '[data-level="high"] &': { background: "oklch(0.7 0.16 70)" },
  '[data-level="full"] &': { background: "oklch(0.6 0.2 25)" },
})

/** The reading as text, read from the nearest meter. */
function UsedText(handle: Handle) {
  return () => `${meter.read(handle).slotState("value").text} of ${quota.toLocaleString()}`
}

export const MeterMixins = clientEntry(import.meta.url, function MeterMixins(handle: Handle) {
  let used = 700

  function send() {
    used = Math.min(quota, used + 120)
    handle.update()
  }

  return () => (
    <div style={{ display: "grid", justifyItems: "start", gap: "1rem", width: "min(100%, 20rem)" }}>
      <meter.Context
        value={used}
        max={quota}
        format={{ maximumFractionDigits: 0 }}
        getValueLabel={(_value, details) => `${details.formatted} of ${quota} requests`}
      >
        <div
          style={{ width: "100%" }}
          data-level={used >= quota ? "full" : used >= 800 ? "high" : "ok"}
          mix={meter.root()}
        >
          <span mix={meter.label()}>API requests today</span>
          <span mix={meter.value()}>
            <UsedText />
          </span>
          <div mix={meter.track()}>
            <div mix={[indicator, meter.indicator()]} />
          </div>
        </div>
      </meter.Context>
      <button.Context disabled={used >= quota} action={send}>
        <button mix={button.root()}>{used >= quota ? "Quota reached" : "Send 120 requests"}</button>
      </button.Context>
    </div>
  )
})
