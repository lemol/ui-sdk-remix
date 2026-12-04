import { clientEntry, css, type Handle } from "remix/component"
import { switchControl } from "ui-sdk-remix/switch"

const row = css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" })

export const SwitchMixins = clientEntry(import.meta.url, function SwitchMixins(handle: Handle) {
  let quiet = false
  let last = "None yet"

  return () => (
    <switchControl.Context name="do-not-disturb">
      <div
        style={{ display: "flex", flexDirection: "column", gap: "0.5rem", width: "min(100%, 20rem)" }}
        mix={switchControl.onCheckedChange((event) => {
          quiet = event.value
          last = `${String(event.value)}, by ${event.reason} from the ${event.source}`
          handle.update()
        })}
      >
        <div mix={row}>
          <label for="do-not-disturb">Do not disturb</label>
          <button id="do-not-disturb" mix={switchControl.root()}>
            <span mix={switchControl.thumb()} />
          </button>
          <input mix={switchControl.input()} />
        </div>
        <p style={{ margin: 0 }}>
          {quiet ? "Notifications are paused until 9:00." : "You'll be notified as messages arrive."}
        </p>
        <small>Last change: {last}</small>
      </div>
    </switchControl.Context>
  )
})
