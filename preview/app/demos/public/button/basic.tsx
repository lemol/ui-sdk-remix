import { clientEntry, type Handle } from "remix/component"
import { Button } from "ui-sdk-remix/button"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const ButtonDemo = clientEntry(import.meta.url, function ButtonDemo(handle: Handle) {
  let saves = 0

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
      <Button
        data-variant="solid"
        action={async () => {
          // While the Promise is pending the button is busy and ignores presses.
          await wait(1200)
          saves++
          handle.update()
        }}
      >
        {(state) => (state.pending ? "Saving…" : "Save changes")}
      </Button>
      <p aria-live="polite" style={{ margin: 0 }}>
        {saves === 0 ? "Not saved yet." : `Saved ${saves} ${saves === 1 ? "time" : "times"}.`}
      </p>
    </div>
  )
})
