import { clientEntry } from "remix/component"
import {
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "ui-sdk-remix/popover"

export const PopoverDemo = clientEntry(import.meta.url, function PopoverDemo() {
  return () => (
    <Popover>
      <PopoverTrigger class="popover-trigger">Share</PopoverTrigger>
      <PopoverContent class="popover-content" sideOffset={8}>
        <PopoverArrow class="popover-arrow" />
        <PopoverTitle class="popover-title">Share this document</PopoverTitle>
        <PopoverDescription class="popover-description">Anyone with the link can view it.</PopoverDescription>
        <div class="popover-row">
          <input class="popover-input" readOnly defaultValue="https://example.com/d/q3-plan" aria-label="Link" />
          <PopoverClose class="popover-button">Done</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  )
})
