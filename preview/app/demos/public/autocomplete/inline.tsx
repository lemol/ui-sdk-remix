import { clientEntry, type Handle } from "remix/component"
import { autocomplete, dataItems } from "ui-sdk-remix/autocomplete"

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
    dataItems(autocomplete.read(handle).slotState("list").items).map((country) => (
      <autocomplete.ItemContext key={country.value} value={country.value}>
        <div mix={autocomplete.item()}>{country.label}</div>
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
