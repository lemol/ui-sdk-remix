import { clientEntry, type Handle } from "remix/component"
import { combobox } from "ui-sdk-remix/combobox"

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "grace", label: "Grace Hopper" },
  { value: "alan", label: "Alan Turing" },
  { value: "katherine", label: "Katherine Johnson" },
  { value: "linus", label: "Linus Torvalds" },
  { value: "margaret", label: "Margaret Hamilton" },
]

/** The empty part stays in the page as a live region: its text is there only while nothing matches. */
function EmptyText(handle: Handle) {
  return () => (combobox.read(handle).slotState("empty").empty ? "Nobody by that name." : null)
}

/** A multiple combobox submits one hidden input per chosen value, written from the value it reads. */
function ValueInputs(handle: Handle) {
  return () => {
    // A list's value is an array when it's multiple.
    const { value } = combobox.read(handle).state
    return Array.isArray(value) && value.map((item) => <input key={item} mix={combobox.valueInput({ value: item })} />)
  }
}

export const ComboboxMultiple = clientEntry(import.meta.url, function ComboboxMultiple(handle: Handle) {
  let reviewers = ["ada", "grace"]

  return () => (
    <div>
      <combobox.Context
        name="reviewers"
        multiple
        value={reviewers}
        onValueChange={(next) => {
          reviewers = next
          handle.update()
        }}
      >
        <label mix={combobox.label()}>Reviewers</label>
        <div mix={combobox.chips()}>
          {reviewers.map((value) => {
            const label = people.find((person) => person.value === value)?.label ?? value
            return (
              <div key={value} mix={combobox.chip({ id: value, value })}>
                {label}
                <button mix={combobox.chipRemove({ id: value, value })} aria-label={`Remove ${label}`} />
              </div>
            )
          })}
          <input mix={combobox.input()} placeholder={reviewers.length ? "" : "Add people…"} />
        </div>
        <div mix={combobox.content({ sideOffset: 6 })}>
          <div mix={combobox.list()}>
            {people.map((person) => (
              <combobox.ItemContext key={person.value} value={person.value} label={person.label}>
                <div mix={combobox.item()}>
                  <span mix={combobox.itemText({ text: person.label, write: true })}>{person.label}</span>
                  <span mix={combobox.itemIndicator()} />
                </div>
              </combobox.ItemContext>
            ))}
          </div>
          <div mix={combobox.empty()}>
            <EmptyText />
          </div>
        </div>
        <ValueInputs />
      </combobox.Context>
    </div>
  )
})
