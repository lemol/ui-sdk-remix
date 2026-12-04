import { clientEntry } from "remix/component"
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack } from "ui-sdk-remix/progress"

export const ProgressIndeterminate = clientEntry(import.meta.url, function ProgressIndeterminate() {
  return () => (
    <Progress value={null} style={{ maxWidth: "20rem" }}>
      <ProgressLabel>Connecting to the server…</ProgressLabel>
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </Progress>
  )
})
