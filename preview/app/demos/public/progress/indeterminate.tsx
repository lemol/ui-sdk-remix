import { clientEntry } from "remix/component"
import { progress } from "ui-sdk-remix/progress"

export const ProgressIndeterminate = clientEntry(import.meta.url, function ProgressIndeterminate() {
  return () => (
    <progress.Context value={null}>
      <div style={{ maxWidth: "20rem" }} mix={progress.root()}>
        <span mix={progress.label()}>Connecting to the server…</span>
        <div mix={progress.track()}>
          <div mix={progress.indicator()} />
        </div>
      </div>
    </progress.Context>
  )
})
