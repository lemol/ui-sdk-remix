import { clientEntry } from "remix/component"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerTitle,
  DrawerTrigger,
} from "ui-sdk-remix/drawer"

const goals = [
  { label: "Move", value: "420 / 500 kcal" },
  { label: "Exercise", value: "26 / 30 min" },
  { label: "Stand", value: "9 / 12 h" },
]

export const DrawerDemo = clientEntry(import.meta.url, function DrawerDemo() {
  return () => (
    <Drawer>
      <DrawerTrigger class="drawer-trigger">Today's activity</DrawerTrigger>
      <DrawerBackdrop class="drawer-backdrop" />
      <DrawerContent class="drawer-content">
        <DrawerHandle class="drawer-handle" />
        <div class="drawer-inner">
          <DrawerTitle class="drawer-title">Today's activity</DrawerTitle>
          <DrawerDescription class="drawer-description">Drag the handle down, or press Escape, to close.</DrawerDescription>
          <ul class="drawer-list">
            {goals.map((goal) => (
              <li key={goal.label}>
                <span>{goal.label}</span>
                <strong>{goal.value}</strong>
              </li>
            ))}
          </ul>
          <DrawerClose class="drawer-button">Done</DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
})
