import { clientEntry, type Handle } from "remix/component"
import { autocomplete } from "ui-sdk-remix/autocomplete"

const countries = [
  "Angola",
  "Argentina",
  "Australia",
  "Austria",
  "Belgium",
  "Brazil",
  "Canada",
  "Chile",
  "Denmark",
  "France",
  "Germany",
  "Portugal",
  "Spain",
]

/** The data items that match the text, read from the list's state: core filters them. */
function Suggestions(handle: Handle) {
  return () =>
    (autocomplete.read(handle).slotState("list").items as string[]).map((country) => (
      <autocomplete.ItemContext key={country} value={country}>
        <div mix={autocomplete.item()}>{country}</div>
      </autocomplete.ItemContext>
    ))
}

// Suggestions as data, filtered by their start, with the first one typed ahead.
export const AutocompleteInline = clientEntry(import.meta.url, function AutocompleteInline() {
  return () => (
    <div>
      <autocomplete.Context items={countries} filter="startsWith" inlineComplete autoHighlight>
        <label mix={autocomplete.label()}>Country</label>
        <input mix={autocomplete.input()} placeholder="Start typing…" />
        <div mix={autocomplete.content({ sideOffset: 6 })}>
          <div mix={autocomplete.list()}>
            <Suggestions />
          </div>
        </div>
      </autocomplete.Context>
    </div>
  )
})
