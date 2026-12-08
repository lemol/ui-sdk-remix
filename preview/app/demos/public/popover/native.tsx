import { clientEntry } from "remix/component"
import { field } from "ui-sdk-remix/field/native"
import { input } from "ui-sdk-remix/input/native"
import { popover } from "ui-sdk-remix/popover/native"

export const NativePopoverDemo = clientEntry(import.meta.url, function NativePopoverDemo() {
  return () => (
    <popover.Context>
      {/* The trigger opens the popover through `popovertarget`, before the page hydrates too. */}
      <button mix={popover.trigger()}>Share</button>
      {/* A `popover` element, in the top layer, placed against its trigger by CSS anchor positioning. */}
      <div mix={popover.content({ sideOffset: 8 })}>
        <h2 mix={popover.title()}>Share this document</h2>
        <p mix={popover.description()}>Anyone with the link can view it.</p>
        <field.Context>
          <div mix={field.root()}>
            <label mix={field.label()}>Link</label>
            {/* A popover leaves the focus on its trigger, unless something inside asks for it with `autofocus`. */}
            <input.Context defaultValue="https://example.com/d/q3-plan">
              <input readOnly autofocus mix={[field.control(), input.root()]} />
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
