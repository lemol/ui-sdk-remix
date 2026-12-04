import { clientEntry } from "remix/component"
import { tooltip } from "ui-sdk-remix/tooltip"

export const TooltipDescription = clientEntry(import.meta.url, function TooltipDescription() {
  return () => (
    <tooltip.Context>
      <button mix={tooltip.trigger()}>Publish</button>
      <div mix={tooltip.content({ side: "right", sideOffset: 8 })}>
        Makes the page public. You can unpublish it later.
      </div>
    </tooltip.Context>
  )
})
