import { clientEntry } from "remix/component"
import { Toggle } from "ui-sdk-remix/toggle"

export const ToggleDemo = clientEntry(import.meta.url, function ToggleDemo() {
  return () => (
    <Toggle class="toggle toggle-labelled" defaultPressed>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1.8 9.9 5.6l4.1.6-3 2.9.7 4.1L8 11.3l-3.7 1.9.7-4.1-3-2.9 4.1-.6z" />
      </svg>
      {/* The label stays the same: aria-pressed says whether it's on. */}
      Favorite
    </Toggle>
  )
})
