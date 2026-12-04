import { clientEntry, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"
import { progress } from "ui-sdk-remix/progress"

/** The value as text, formatted for the page's locale, read from the nearest progress. */
function ValueText(handle: Handle) {
  return () => progress.read(handle).slotState("value").text
}

export const ProgressDemo = clientEntry(import.meta.url, function ProgressDemo(handle: Handle) {
  let value = 0
  let timer: ReturnType<typeof setInterval> | undefined
  const stop = () => clearInterval(timer)
  handle.signal.addEventListener("abort", stop)

  function upload() {
    stop()
    value = 0
    handle.update()
    timer = setInterval(() => {
      value = Math.min(100, value + 4 + Math.round(Math.random() * 8))
      if (value === 100) stop()
      handle.update()
    }, 120)
  }

  return () => (
    <div style={{ display: "grid", justifyItems: "start", gap: "1rem", width: "min(100%, 20rem)" }}>
      <progress.Context value={value}>
        <div mix={progress.root()}>
          <span mix={progress.label()}>{value === 100 ? "Uploaded report.pdf" : "Uploading report.pdf"}</span>
          <span mix={progress.value()}>
            <ValueText />
          </span>
          <div mix={progress.track()}>
            <div mix={progress.indicator()} />
          </div>
        </div>
      </progress.Context>
      <button.Context action={upload}>
        <button mix={button.root()}>{value === 0 ? "Start upload" : "Upload again"}</button>
      </button.Context>
    </div>
  )
})
