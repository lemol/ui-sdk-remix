import { clientEntry } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { input } from "ui-sdk-remix/input"
import { popover } from "ui-sdk-remix/popover"

export const PopoverDemo = clientEntry(import.meta.url, function PopoverDemo() {
  return () => (
    <popover.Context>
      <button mix={popover.trigger()}>Share</button>
      <div mix={popover.content({ sideOffset: 8 })}>
        <div mix={popover.arrow()} />
        <h2 mix={popover.title()}>Share this document</h2>
        <p mix={popover.description()}>Anyone with the link can view it.</p>
        <field.Context>
          <div mix={field.root()}>
            <label mix={field.label()}>Link</label>
            {/* The field's control mixin, then the input's own. */}
            <input.Context>
              <input readOnly defaultValue="https://example.com/d/q3-plan" mix={[field.control(), input.root()]} />
            </input.Context>
          </div>
        </field.Context>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button mix={popover.close()} data-variant="solid">
            Done
          </button>
        </div>
      </div>
    </popover.Context>
  )
})
