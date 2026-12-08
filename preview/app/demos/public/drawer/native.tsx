import { clientEntry } from "remix/component"
import { drawer } from "ui-sdk-remix/drawer/native"

const goals = [
  { label: "Move", value: "420 / 500 kcal" },
  { label: "Exercise", value: "26 / 30 min" },
  { label: "Stand", value: "9 / 12 h" },
]

export const NativeDrawerDemo = clientEntry(import.meta.url, function NativeDrawerDemo() {
  return () => (
    <drawer.Context>
      <button mix={drawer.trigger()}>Today's activity</button>
      {/* A <dialog> the stylesheet places against an edge, by its `data-side`. */}
      <dialog mix={drawer.content()}>
        <h2 mix={drawer.title()}>Today's activity</h2>
        <p mix={drawer.description()}>Press Escape, or outside the drawer, to close.</p>
        <ul style={{ margin: 0 }}>
          {goals.map((goal) => (
            <li key={goal.label}>
              <span>{goal.label}</span>: <strong>{goal.value}</strong>
            </li>
          ))}
        </ul>
        <button mix={drawer.close()} data-variant="solid">
          Done
        </button>
      </dialog>
    </drawer.Context>
  )
})
