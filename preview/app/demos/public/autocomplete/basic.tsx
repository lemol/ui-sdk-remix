import { clientEntry, type Handle } from "remix/component"
import { autocomplete } from "ui-sdk-remix/autocomplete"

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

/** The empty part stays in the page as a live region: its text is there only while nothing matches. */
function EmptyText(handle: Handle) {
  return () => (autocomplete.read(handle).slotState("empty").empty ? "Press Enter to search anyway." : null)
}

export const AutocompleteDemo = clientEntry(import.meta.url, function AutocompleteDemo(handle: Handle) {
  let searched = ""

  return () => (
    <div>
      <autocomplete.Context
        submitOnSelect
        onSubmit={(value) => {
          searched = value
          handle.update()
        }}
      >
        <label mix={autocomplete.label()}>Search packages</label>
        <div style={{ display: "flex", gap: "4px" }}>
          <input mix={autocomplete.input()} placeholder="e.g. remix" />
          <button mix={autocomplete.clear()} aria-label="Clear">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </button>
        </div>
        <div mix={autocomplete.content({ sideOffset: 6 })}>
          <div mix={autocomplete.list()}>
            {packages.map((name) => (
              <autocomplete.ItemContext key={name} value={name}>
                <div mix={autocomplete.item()}>
                  <span mix={autocomplete.itemText({ text: name, write: true })}>{name}</span>
                </div>
              </autocomplete.ItemContext>
            ))}
          </div>
          <div mix={autocomplete.empty()}>
            <EmptyText />
          </div>
        </div>
      </autocomplete.Context>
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
