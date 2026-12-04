import { clientEntry, css, type Handle } from "remix/component"
import { toggle } from "ui-sdk-remix/toggle"

const actions = [
  { value: "pin", label: "Pin", path: "M6 2.5h4M7 2.5v4L4.5 9.5h7L9 6.5v-4M8 9.5V14" },
  { value: "mute", label: "Mute", path: "M3 6.5h2.5L9 3.5v9l-3.5-3H3zM11.5 6l3 3M14.5 6l-3 3" },
]

const pressed = css({ '&[aria-pressed="true"]': { fontWeight: 600 } })

export const ToggleMixins = clientEntry(import.meta.url, function ToggleMixins(handle: Handle) {
  const state: Record<string, boolean> = { pin: true, mute: false }
  let last = "None yet"

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", width: "min(100%, 20rem)" }}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        {actions.map((action) => (
          <toggle.Context key={action.value} defaultPressed={state[action.value]}>
            <button
              mix={[
                pressed,
                toggle.root(),
                toggle.onPressedChange((event) => {
                  state[action.value] = event.value
                  last = `${action.label} ${event.value ? "on" : "off"}, by ${event.reason}`
                  handle.update()
                }),
              ]}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">
                <path d={action.path} />
              </svg>
              {action.label}
            </button>
          </toggle.Context>
        ))}
      </div>
      <p style={{ margin: 0 }}>
        #design-reviews is {state.pin ? "pinned" : "not pinned"}, and {state.mute ? "muted" : "notifies you"}.
      </p>
      <small>Last change: {last}</small>
    </div>
  )
})
