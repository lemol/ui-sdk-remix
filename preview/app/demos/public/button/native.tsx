import { clientEntry, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button/native"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** The button's text, read from the nearest button: it renders again when `pending` changes. */
function Label(handle: Handle) {
  return () => (button.read(handle).slotState("root").pending ? "Saving…" : "Save changes")
}

export const NativeButtonDemo = clientEntry(import.meta.url, function NativeButtonDemo(handle: Handle) {
  let saves = 0

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
      <button.Context
        action={async () => {
          // While the Promise is pending the button is busy and ignores presses.
          await wait(1200)
          saves++
          handle.update()
        }}
      >
        <button data-variant="solid" mix={button.root()}>
          <Label />
        </button>
      </button.Context>
      <p aria-live="polite" style={{ margin: 0 }}>
        {saves === 0 ? "Not saved yet." : `Saved ${saves} ${saves === 1 ? "time" : "times"}.`}
      </p>
    </div>
  )
})
