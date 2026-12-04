import { clientEntry } from "remix/component"
import { Tooltip, TooltipContent, TooltipTrigger } from "ui-sdk-remix/tooltip"

export const TooltipDescription = clientEntry(import.meta.url, function TooltipDescription() {
  return () => (
    <Tooltip>
      <TooltipTrigger>Publish</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        Makes the page public. You can unpublish it later.
      </TooltipContent>
    </Tooltip>
  )
})
