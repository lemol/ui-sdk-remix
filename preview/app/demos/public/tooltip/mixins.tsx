import { clientEntry, css, on, type Handle } from "remix/component"
import { tooltip } from "ui-sdk-remix/tooltip"

const label = css({ display: "flex", alignItems: "center", gap: "0.5rem" })

/** The shortcut formatted for this platform, like ⌘S or Ctrl+S, read from the nearest tooltip. */
function ShortcutText(handle: Handle) {
  return () => tooltip.read(handle).slotState("shortcut").text
}

export const TooltipMixins = clientEntry(import.meta.url, function TooltipMixins(handle: Handle) {
  let saves = 0

  return () => (
    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
      <tooltip.Context shortcut="mod+s" delay={200}>
        <button
          aria-label="Save draft"
          mix={[
            tooltip.trigger(),
            on("click", () => {
              saves++
              handle.update()
            }),
          ]}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M3 2.5h8l2.5 2.5v8.5h-11zM5 2.5v3.5h5V2.5M5 13.5V9h6v4.5"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <div mix={[label, tooltip.content({ side: "right", sideOffset: 6 })]}>
          <div mix={tooltip.arrow()} />
          Save draft
          <kbd mix={tooltip.shortcut()}>
            <ShortcutText />
          </kbd>
        </div>
      </tooltip.Context>
      <small aria-live="polite">{saves === 0 ? "Not saved yet" : `Saved ${saves} time${saves === 1 ? "" : "s"}`}</small>
    </div>
  )
})
