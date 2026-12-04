import { clientEntry, type Handle } from "remix/component"
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxLabel,
  ComboboxList,
} from "ui-sdk-remix/combobox"

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "grace", label: "Grace Hopper" },
  { value: "alan", label: "Alan Turing" },
  { value: "katherine", label: "Katherine Johnson" },
  { value: "linus", label: "Linus Torvalds" },
  { value: "margaret", label: "Margaret Hamilton" },
]

export const ComboboxMultiple = clientEntry(import.meta.url, function ComboboxMultiple(handle: Handle) {
  let reviewers = ["ada", "grace"]

  return () => (
    <div>
      <Combobox
        name="reviewers"
        multiple
        items={people}
        value={reviewers}
        onValueChange={(next) => {
          reviewers = next as string[]
          handle.update()
        }}
      >
        <ComboboxLabel>Reviewers</ComboboxLabel>
        {/* web.css has no look for chips yet, so this lays them out in a row. */}
        <ComboboxChips>
          {reviewers.map((value) => (
            <ComboboxChip key={value} value={value}>
              {(state) => (
                <>
                  {state.label}
                  <ComboboxChipRemove aria-label={`Remove ${state.label}`} />
                </>
              )}
            </ComboboxChip>
          ))}
          <ComboboxInput placeholder={reviewers.length ? "" : "Add people…"} />
        </ComboboxChips>
        <ComboboxContent sideOffset={6}>
          <ComboboxList />
          <ComboboxEmpty>Nobody by that name.</ComboboxEmpty>
        </ComboboxContent>
      </Combobox>
    </div>
  )
})
