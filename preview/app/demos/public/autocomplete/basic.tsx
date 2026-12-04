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
    <div>
      <Autocomplete
        submitOnSelect
        onSubmit={(value) => {
          searched = value
          handle.update()
        }}
      >
        <AutocompleteLabel>Search packages</AutocompleteLabel>
        <div style={{ display: "flex", gap: "4px" }}>
          <AutocompleteInput placeholder="e.g. remix" />
          <AutocompleteClear aria-label="Clear">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </AutocompleteClear>
        </div>
        <AutocompleteContent sideOffset={6}>
          <AutocompleteList>
            {packages.map((name) => (
              <AutocompleteItem key={name} value={name}>
                <AutocompleteItemText>{name}</AutocompleteItemText>
              </AutocompleteItem>
            ))}
          </AutocompleteList>
          <AutocompleteEmpty>Press Enter to search anyway.</AutocompleteEmpty>
        </AutocompleteContent>
      </Autocomplete>
      <p aria-live="polite">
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
