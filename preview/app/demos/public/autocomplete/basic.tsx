import { clientEntry, type Handle } from "remix/component"
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemText,
  AutocompleteLabel,
  AutocompleteList,
} from "ui-sdk-remix/autocomplete"

const packages = [
  "remix",
  "react",
  "react-dom",
  "redux",
  "rollup",
  "rxjs",
  "svelte",
  "solid-js",
  "typescript",
  "vite",
  "vitest",
  "vue",
]

export const AutocompleteDemo = clientEntry(import.meta.url, function AutocompleteDemo(handle: Handle) {
  let searched = ""

  return () => (
    <div class="autocomplete-field">
      <Autocomplete
        submitOnSelect
        onSubmit={(value) => {
          searched = value
          handle.update()
        }}
      >
        <AutocompleteLabel class="autocomplete-label">Search packages</AutocompleteLabel>
        <div class="autocomplete-control">
          <svg class="autocomplete-search-icon" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <AutocompleteInput class="autocomplete-input" placeholder="e.g. remix" />
          <AutocompleteClear class="autocomplete-clear" aria-label="Clear">
            ×
          </AutocompleteClear>
        </div>
        <AutocompleteContent class="autocomplete-content" sideOffset={6}>
          <AutocompleteList>
            {packages.map((name) => (
              <AutocompleteItem key={name} value={name} class="autocomplete-item">
                <AutocompleteItemText>{name}</AutocompleteItemText>
              </AutocompleteItem>
            ))}
          </AutocompleteList>
          <AutocompleteEmpty class="autocomplete-empty">Press Enter to search anyway.</AutocompleteEmpty>
        </AutocompleteContent>
      </Autocomplete>
      <p class="autocomplete-output" aria-live="polite">
        {searched ? (
          <>
            Searched for <code>{searched}</code>
          </>
        ) : (
          "Type, then pick a suggestion or press Enter."
        )}
      </p>
    </div>
  )
})
