import { clientEntry, type Handle } from "remix/component"
import { segmentedControl } from "ui-sdk-remix/segmented-control/native"

const views = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
  { value: "calendar", label: "Calendar" },
]

export const NativeSegmentedControlDemo = clientEntry(import.meta.url, function NativeSegmentedControlDemo(handle: Handle) {
  let view: string | null = "board"

  return () => (
    <div>
      <segmentedControl.Context value={view}>
        <fieldset
          aria-label="View"
          mix={[
            segmentedControl.root(),
            segmentedControl.onValueChange((event) => {
              view = event.value
              handle.update()
            }),
          ]}
        >
          {/* Each segment is a label around its radio: the arrow keys move between them, and a form submits the checked one. */}
          {views.map((option) => (
            <label key={option.value}>
              <input type="radio" name="view" value={option.value} defaultChecked={option.value === view} />
              {option.label}
            </label>
          ))}
        </fieldset>
      </segmentedControl.Context>
      <p>
        Showing tasks as a <strong>{view}</strong>.
      </p>
    </div>
  )
})
