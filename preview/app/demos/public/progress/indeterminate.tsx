import { clientEntry } from "remix/component"
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack } from "ui-sdk-remix/progress"

export const ProgressIndeterminate = clientEntry(import.meta.url, function ProgressIndeterminate() {
  return () => (
    <Progress class="progress" value={null}>
      <div class="progress-header">
        <ProgressLabel class="progress-label">Connecting to the server…</ProgressLabel>
      </div>
      <ProgressTrack class="progress-track">
        <ProgressIndicator class="progress-indicator" />
      </ProgressTrack>
    </Progress>
  )
})
