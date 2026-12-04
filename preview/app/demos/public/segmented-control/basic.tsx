import { clientEntry, type Handle } from "remix/component"
import { segmentedControl } from "ui-sdk-remix/segmented-control"

const views = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
  { value: "calendar", label: "Calendar" },
]

export const SegmentedControlDemo = clientEntry(import.meta.url, function SegmentedControlDemo(handle: Handle) {
  let view: string | null = "board"

  return () => (
    <div>
      <segmentedControl.Context name="view" value={view}>
        <div
          aria-label="View"
          mix={[
            segmentedControl.root(),
            segmentedControl.onValueChange((event) => {
              view = event.value
              handle.update()
            }),
          ]}
        >
          <span mix={segmentedControl.indicator()} />
          {views.map((option) => (
            <segmentedControl.ItemContext key={option.value} value={option.value}>
              <button mix={segmentedControl.item()}>{option.label}</button>
              {/* A native radio after each segment submits the value with a form. */}
              <input mix={segmentedControl.input({ value: option.value })} />
            </segmentedControl.ItemContext>
          ))}
        </div>
      </segmentedControl.Context>
      <p>
        Showing tasks as a <strong>{view}</strong>.
      </p>
    </div>
  )
})
