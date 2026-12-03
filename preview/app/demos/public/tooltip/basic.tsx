import { clientEntry } from "remix/component"
import { Tooltip, TooltipArrow, TooltipContent, TooltipTrigger } from "ui-sdk-remix/tooltip"

const actions = [
  { label: "Bold", path: "M5 3h4.5a2.5 2.5 0 0 1 0 5H5zM5 8h5a2.5 2.5 0 0 1 0 5H5z" },
  { label: "Italic", path: "M7 3h5M4 13h5M9.5 3 6.5 13" },
  { label: "Underline", path: "M4.5 3v4.5a3.5 3.5 0 0 0 7 0V3M3.5 13.5h9" },
]

export const TooltipDemo = clientEntry(import.meta.url, function TooltipDemo() {
  return () => (
    <div class="tooltip-toolbar">
      {actions.map((action) => (
        <Tooltip key={action.label}>
          <TooltipTrigger class="tooltip-trigger">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d={action.path} fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </TooltipTrigger>
          <TooltipContent class="tooltip-content" sideOffset={6}>
            <TooltipArrow class="tooltip-arrow" />
            {action.label}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
})
