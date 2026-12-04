import { clientEntry, type Handle } from "remix/component"
import { select } from "ui-sdk-remix/select"

const sizes = [
  { value: "s", label: "Small" },
  { value: "m", label: "Medium" },
  { value: "l", label: "Large" },
  { value: "xl", label: "Extra large", disabled: true },
]

/** The selected size's label, read from the nearest select, or the placeholder. */
function ValueText(handle: Handle) {
  return () => {
    const value = select.read(handle).slotState("value", { placeholder: "Pick a size" })
    return value.placeholder ? "Pick a size" : value.label
  }
}

export const SelectMixins = clientEntry(import.meta.url, function SelectMixins(handle: Handle) {
  let size = "m"

  return () => (
    <select.Context name="size" defaultValue="m" items={sizes}>
      <div
        mix={[
          select.root(),
          select.onValueChange((event) => {
            size = String(event.value)
            handle.update()
          }),
        ]}
      >
        <label mix={select.label()}>Size</label>
        <button mix={select.trigger()}>
          <span mix={select.value({ placeholder: "Pick a size" })}>
            <ValueText />
          </span>
        </button>
        <div mix={select.content({ sideOffset: 6 })}>
          <div mix={select.list()}>
            {sizes.map((item) => (
              <select.ItemContext key={item.value} value={item.value} label={item.label} disabled={item.disabled}>
                <div mix={select.item()}>
                  <span mix={select.itemText()}>{item.label}</span>
                  <span mix={select.itemIndicator()} />
                </div>
              </select.ItemContext>
            ))}
          </div>
        </div>
        <input mix={select.formInput()} />
        <p>
          Size: <code>{size}</code>
        </p>
      </div>
    </select.Context>
  )
})
