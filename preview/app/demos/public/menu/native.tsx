import { clientEntry, type Handle } from "remix/component"
import { menu } from "ui-sdk-remix/menu/native"

export const NativeMenuDemo = clientEntry(import.meta.url, function NativeMenuDemo(handle: Handle) {
  let last = "Nothing yet"
  const act = (action: string) => () => {
    last = action
    handle.update()
  }

  return () => (
    <div style={{ display: "grid", justifyItems: "center", gap: "1rem" }}>
      <menu.Context>
        {/* The trigger toggles the popover through `commandfor`, before the page hydrates too. */}
        <button mix={menu.trigger()}>
          Options
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </button>
        <div mix={menu.content({ sideOffset: 6 })}>
          {/* The items are a focus group: the browser moves between them with the arrow keys. */}
          <div mix={menu.items()}>
            <button mix={menu.item({ onSelect: act("New tab") })}>New tab</button>
            <button mix={menu.item({ onSelect: act("New window") })}>New window</button>
            <button mix={menu.item({ disabled: true })}>Print…</button>
            <hr />
            <button mix={menu.item({ onSelect: act("Email link") })}>Email link</button>
            <button mix={menu.item({ onSelect: act("Copy link") })}>Copy link</button>
            <hr />
            <button data-destructive="" mix={menu.item({ onSelect: act("Close window") })}>
              Close window
            </button>
          </div>
        </div>
      </menu.Context>
      <p style={{ margin: 0 }}>Last action: {last}</p>
    </div>
  )
})
