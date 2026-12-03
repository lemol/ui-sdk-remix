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
    <div class="combobox-field">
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
        <ComboboxLabel class="combobox-label">Reviewers</ComboboxLabel>
        <ComboboxChips class="combobox-chips">
          {reviewers.map((value) => (
            <ComboboxChip key={value} value={value} class="combobox-chip">
              {(state) => (
                <>
                  {state.label}
                  <ComboboxChipRemove class="combobox-chip-remove" aria-label={`Remove ${state.label}`}>
                    ×
                  </ComboboxChipRemove>
                </>
              )}
            </ComboboxChip>
          ))}
          <ComboboxInput class="combobox-chips-input" placeholder={reviewers.length ? "" : "Add people…"} />
        </ComboboxChips>
        <ComboboxContent class="combobox-content" sideOffset={6}>
          <ComboboxList class="combobox-list" />
          <ComboboxEmpty class="combobox-empty">Nobody by that name.</ComboboxEmpty>
        </ComboboxContent>
      </Combobox>
    </div>
  )
})
