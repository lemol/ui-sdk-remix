import { clientEntry, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button/native"
import { progress } from "ui-sdk-remix/progress/native"

export const NativeProgressDemo = clientEntry(import.meta.url, function NativeProgressDemo(handle: Handle) {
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
      <div class="progress-field">
        <label for="native-progress-upload">{value === 100 ? "Uploaded report.pdf" : "Uploading report.pdf"}</label>
        <span aria-hidden="true">{value}%</span>
        <progress.Context value={value} format={(_value, percent) => `${Math.round(percent)}%`}>
          {/* The track and its filled part are the <progress> element's own. */}
          <progress id="native-progress-upload" mix={progress.root()} />
        </progress.Context>
      </div>
      <button.Context action={upload}>
        <button mix={button.root()}>{value === 0 ? "Start upload" : "Upload again"}</button>
      </button.Context>
    </div>
  )
})
