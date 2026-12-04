import { clientEntry } from "remix/component"
import { input, inputGroup } from "ui-sdk-remix/input"

export const InputDemo = clientEntry(import.meta.url, function InputDemo() {
  return () => (
    <inputGroup.Context>
      <div mix={inputGroup.group()}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" />
          <path d="m10.5 10.5 3 3" />
        </svg>
        <input.Context>
          <input type="search" aria-label="Search" placeholder="Search projects" defaultValue="Remix" mix={input.root()} />
        </input.Context>
        <button aria-label="Clear search" mix={inputGroup.clear()}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="m4 4 8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>
    </inputGroup.Context>
  )
})
