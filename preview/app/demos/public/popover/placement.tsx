import { clientEntry } from "remix/component"
import { popover } from "ui-sdk-remix/popover"

const sides = ["top", "right", "bottom", "left"] as const

export const PopoverPlacement = clientEntry(import.meta.url, function PopoverPlacement() {
  return () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
      {sides.map((side) => (
        <popover.Context key={side}>
          <button mix={popover.trigger()}>{side}</button>
          <div mix={popover.content({ side, sideOffset: 8 })}>
            <div mix={popover.arrow()} />
            <h2 mix={popover.title()}>Opens on the {side}</h2>
          </div>
        </popover.Context>
      ))}
    </div>
  )
})
