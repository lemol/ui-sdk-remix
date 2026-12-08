import { clientEntry } from "remix/component"
import { input } from "ui-sdk-remix/input/native"

export const NativeInputDemo = clientEntry(import.meta.url, function NativeInputDemo() {
  return () => (
    <div class="search-field">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <circle cx="7" cy="7" r="4.5" />
        <path d="m10.5 10.5 3 3" />
      </svg>
      <input.Context defaultValue="Remix">
        {/* A search input clears itself: the browser draws the button, and Escape empties it. */}
        <input type="search" aria-label="Search" placeholder="Search projects" mix={input.root()} />
      </input.Context>
    </div>
  )
})
