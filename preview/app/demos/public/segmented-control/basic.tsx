import { clientEntry, type Handle } from "remix/component"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "ui-sdk-remix/segmented-control"

const views = [
  { value: "list", label: "List", icon: "M2.5 4h11M2.5 8h11M2.5 12h11" },
  { value: "board", label: "Board", icon: "M2.5 2.5h4v11h-4zM9.5 2.5h4v7h-4z" },
  { value: "calendar", label: "Calendar", icon: "M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3" },
]

export const SegmentedControlDemo = clientEntry(import.meta.url, function SegmentedControlDemo(handle: Handle) {
  let view: string | null = "board"

  return () => (
    <div class="segmented-demo">
      <SegmentedControl
        class="segmented"
        name="view"
        aria-label="View"
        value={view}
        onValueChange={(next) => {
          view = next
          handle.update()
        }}
      >
        <SegmentedControlIndicator class="segmented-indicator" />
        {views.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value} class="segmented-item">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d={option.icon} fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
            </svg>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <p class="segmented-caption">
        Showing tasks as a <strong>{view}</strong>.
      </p>
    </div>
  )
})
