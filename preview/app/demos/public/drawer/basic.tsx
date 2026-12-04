import { clientEntry } from "remix/component"
import { drawer } from "ui-sdk-remix/drawer"

const goals = [
  { label: "Move", value: "420 / 500 kcal" },
  { label: "Exercise", value: "26 / 30 min" },
  { label: "Stand", value: "9 / 12 h" },
]

export const DrawerDemo = clientEntry(import.meta.url, function DrawerDemo() {
  return () => (
    <drawer.Context>
      <button mix={drawer.trigger()}>Today's activity</button>
      <div mix={drawer.backdrop()} />
      {/* The full-screen layer the drawer sits in, and scrolls in. */}
      <div mix={drawer.viewport()}>
        <div mix={drawer.content()}>
          <button mix={drawer.handle()} aria-label="Resize" style={{ alignSelf: "center", width: "3rem" }} />
          <h2 mix={drawer.title()}>Today's activity</h2>
          <p mix={drawer.description()}>Drag the handle down, or press Escape, to close.</p>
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
        </div>
      </div>
    </drawer.Context>
  )
})
