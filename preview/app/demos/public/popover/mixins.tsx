import { clientEntry } from "remix/component"
import { popover } from "ui-sdk-remix/popover"

export const PopoverMixins = clientEntry(import.meta.url, function PopoverMixins() {
  return () => (
    <popover.Context>
      <button mix={popover.trigger()}>Share</button>
      <div mix={popover.content({ sideOffset: 8 })}>
        <div mix={popover.arrow()} />
        <h2 mix={popover.title()}>Share this document</h2>
        <p mix={popover.description()}>Anyone with the link can view it.</p>
        <button mix={popover.close()}>Done</button>
      </div>
    </popover.Context>
  )
})
