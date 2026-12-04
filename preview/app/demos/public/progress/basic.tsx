import { clientEntry, type Handle } from "remix/component"
import { Button } from "ui-sdk-remix/button"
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
    <div style={{ display: "grid", justifyItems: "start", gap: "1rem", width: "min(100%, 20rem)" }}>
      <Progress value={value}>
        <ProgressLabel>{value === 100 ? "Uploaded report.pdf" : "Uploading report.pdf"}</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <Button action={upload}>{value === 0 ? "Start upload" : "Upload again"}</Button>
    </div>
  )
})
