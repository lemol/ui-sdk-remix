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
    <div class="autocomplete-field">
      <Autocomplete items={countries} filter="startsWith" inlineComplete autoHighlight>
        <AutocompleteLabel class="autocomplete-label">Country</AutocompleteLabel>
        <div class="autocomplete-control">
          <AutocompleteInput class="autocomplete-input" placeholder="Start typing…" />
        </div>
        <AutocompleteContent class="autocomplete-content" sideOffset={6} />
      </Autocomplete>
    </div>
  )
})
