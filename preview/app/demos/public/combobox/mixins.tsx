import { clientEntry, css, type Handle } from "remix/component"
import { combobox } from "ui-sdk-remix/combobox"

const languages = [
  { value: "ts", label: "TypeScript", ext: ".ts" },
  { value: "js", label: "JavaScript", ext: ".js" },
  { value: "rs", label: "Rust", ext: ".rs" },
  { value: "go", label: "Go", ext: ".go" },
  { value: "py", label: "Python", ext: ".py" },
  { value: "rb", label: "Ruby", ext: ".rb" },
  { value: "kt", label: "Kotlin", ext: ".kt" },
  { value: "swift", label: "Swift", ext: ".swift" },
]

const field = css({ display: "flex", alignItems: "center", gap: "0.25rem" })
const ext = css({ marginInlineStart: "auto", opacity: 0.6 })

/** The empty part stays in the page as a live region: its text is there only while nothing matches. */
function EmptyText(handle: Handle) {
  return () => (combobox.read(handle).slotState("empty").empty ? "No language matches." : null)
}

export const ComboboxMixins = clientEntry(import.meta.url, function ComboboxMixins(handle: Handle) {
  let language: string | null = null
  let query = ""

  return () => (
    <form>
      <combobox.Context name="language">
        <div
          mix={[
            combobox.onValueChange((event) => {
              language = event.value as string | null
              handle.update()
            }),
            combobox.onQueryChange((event) => {
              query = event.value
              handle.update()
            }),
          ]}
        >
          <label mix={combobox.label()}>Language</label>
          <div mix={field}>
            <input mix={combobox.input()} placeholder="Search languages…" />
            <button mix={combobox.clear()} aria-label="Clear" />
            <button mix={combobox.trigger()} aria-label="Show languages" />
          </div>
          <div mix={combobox.content({ sideOffset: 6 })}>
            <div mix={combobox.list()}>
              {languages.map((item) => (
                <combobox.ItemContext key={item.value} value={item.value} label={item.label}>
                  <div mix={combobox.item()}>
                    {/* With `write`, core writes the text itself, with what matches the query in <mark>. */}
                    <span mix={combobox.itemText({ text: item.label, write: true })}>{item.label}</span>
                    <small mix={ext}>{item.ext}</small>
                    <span mix={combobox.itemIndicator()} />
                  </div>
                </combobox.ItemContext>
              ))}
            </div>
            <div mix={combobox.empty()}>
              <EmptyText />
            </div>
          </div>
          <input mix={combobox.formInput()} />
        </div>
      </combobox.Context>
      <p>
        Query: <code>{JSON.stringify(query)}</code> · Value: <code>{language ?? "none"}</code>
      </p>
    </form>
  )
})
