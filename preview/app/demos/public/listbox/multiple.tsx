import { clientEntry, type Handle } from "remix/component"
import { listbox } from "ui-sdk-remix/listbox"

const groups = [
  { label: "Cheese", items: ["Mozzarella", "Parmesan", "Gorgonzola"] },
  { label: "Greens", items: ["Basil", "Rocket", "Spinach"] },
]

/** A multiple list submits one hidden input per chosen value, written from the value it reads. */
function ValueInputs(handle: Handle) {
  return () => {
    // A list's value is an array when it's multiple.
    const { value } = listbox.read(handle).state
    return Array.isArray(value) && value.map((item) => <input key={item} mix={listbox.valueInput({ value: item })} />)
  }
}

// Several values at once. Shift with the arrow keys extends the selection.
export const ListboxMultiple = clientEntry(import.meta.url, function ListboxMultiple() {
  return () => (
    <listbox.Context name="toppings" multiple defaultValue={["basil", "mozzarella"]}>
      <div aria-label="Toppings" mix={listbox.root()}>
        {groups.map((group) => (
          <listbox.GroupContext key={group.label}>
            <div mix={listbox.group()}>
              <div mix={listbox.groupLabel()}>{group.label}</div>
              {group.items.map((label) => (
                <listbox.ItemContext key={label} value={label.toLowerCase()}>
                  <div mix={listbox.item()}>
                    {label}
                    <span mix={listbox.itemIndicator()} />
                  </div>
                </listbox.ItemContext>
              ))}
            </div>
          </listbox.GroupContext>
        ))}
      </div>
      <ValueInputs />
    </listbox.Context>
  )
})
