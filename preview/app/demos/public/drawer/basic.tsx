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
      <DrawerTrigger>Today's activity</DrawerTrigger>
      <DrawerBackdrop />
      <DrawerContent>
        <DrawerHandle style={{ alignSelf: "center", width: "3rem" }} />
        <DrawerTitle>Today's activity</DrawerTitle>
        <DrawerDescription>Drag the handle down, or press Escape, to close.</DrawerDescription>
        <ul style={{ margin: 0 }}>
          {goals.map((goal) => (
            <li key={goal.label}>
              <span>{goal.label}</span>: <strong>{goal.value}</strong>
            </li>
          ))}
        </ul>
        <DrawerClose data-variant="solid">Done</DrawerClose>
      </DrawerContent>
    </Drawer>
  )
})
