import { clientEntry } from "remix/component"
import { Popover, PopoverArrow, PopoverContent, PopoverTitle, PopoverTrigger } from "ui-sdk-remix/popover"

const sides = ["top", "right", "bottom", "left"] as const

export const PopoverPlacement = clientEntry(import.meta.url, function PopoverPlacement() {
  return () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
      {sides.map((side) => (
        <Popover key={side}>
          <PopoverTrigger>{side}</PopoverTrigger>
          <PopoverContent side={side} sideOffset={8}>
            <PopoverArrow />
            <PopoverTitle>Opens on the {side}</PopoverTitle>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  )
})
