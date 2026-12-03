import { clientEntry } from "remix/component"
import { Tooltip, TooltipContent, TooltipTrigger } from "ui-sdk-remix/tooltip"

export const TooltipDescription = clientEntry(import.meta.url, function TooltipDescription() {
  return () => (
    <Tooltip>
      <TooltipTrigger class="tooltip-text-trigger">Publish</TooltipTrigger>
      <TooltipContent class="tooltip-content" side="right" sideOffset={8}>
        Makes the page public. You can unpublish it later.
      </TooltipContent>
    </Tooltip>
  )
})
