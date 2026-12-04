import { clientEntry, type Handle } from "remix/component"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "ui-sdk-remix/segmented-control"

const views = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
  { value: "calendar", label: "Calendar" },
]

export const SegmentedControlDemo = clientEntry(import.meta.url, function SegmentedControlDemo(handle: Handle) {
  let view: string | null = "board"

  return () => (
    <div>
      <SegmentedControl
        name="view"
        aria-label="View"
        value={view}
        onValueChange={(next) => {
          view = next
          handle.update()
        }}
      >
        <SegmentedControlIndicator />
        {views.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <p>
        Showing tasks as a <strong>{view}</strong>.
      </p>
    </div>
  )
})
