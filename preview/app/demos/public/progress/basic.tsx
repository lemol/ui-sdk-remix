import { clientEntry, on, type Handle } from "remix/component"
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "ui-sdk-remix/progress"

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
    <div class="progress-card">
      <Progress class="progress" value={value}>
        <div class="progress-header">
          <ProgressLabel class="progress-label">{value === 100 ? "Uploaded report.pdf" : "Uploading report.pdf"}</ProgressLabel>
          <ProgressValue class="progress-value" />
        </div>
        <ProgressTrack class="progress-track">
          <ProgressIndicator class="progress-indicator" />
        </ProgressTrack>
      </Progress>
      <button type="button" class="progress-button" mix={on("click", upload)}>
        {value === 0 ? "Start upload" : "Upload again"}
      </button>
    </div>
  )
})
