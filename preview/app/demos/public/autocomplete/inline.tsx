import { clientEntry } from "remix/component"
import { Autocomplete, AutocompleteContent, AutocompleteInput, AutocompleteLabel } from "ui-sdk-remix/autocomplete"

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

// Suggestions as data, filtered by their start, with the first one typed ahead.
export const AutocompleteInline = clientEntry(import.meta.url, function AutocompleteInline() {
  return () => (
    <div>
      <Autocomplete items={countries} filter="startsWith" inlineComplete autoHighlight>
        <AutocompleteLabel>Country</AutocompleteLabel>
        <AutocompleteInput placeholder="Start typing…" />
        <AutocompleteContent sideOffset={6} />
      </Autocomplete>
    </div>
  )
})
