import { clientEntry } from "remix/component"
import { Popover, PopoverArrow, PopoverContent, PopoverTitle, PopoverTrigger } from "ui-sdk-remix/popover"

const sides = ["top", "right", "bottom", "left"] as const

export const PopoverPlacement = clientEntry(import.meta.url, function PopoverPlacement() {
  return () => (
    <div class="popover-sides">
      {sides.map((side) => (
        <Popover key={side}>
          <PopoverTrigger class="popover-trigger">{side}</PopoverTrigger>
          <PopoverContent class="popover-content popover-small" side={side} sideOffset={8}>
            <PopoverArrow class="popover-arrow" />
            <PopoverTitle class="popover-title">Opens on the {side}</PopoverTitle>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  )
})
