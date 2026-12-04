import { clientEntry, css, on, type Handle } from "remix/component"
import { dialog } from "ui-sdk-remix/dialog"

const actions = css({ display: "flex", justifyContent: "flex-end", gap: "0.5rem" })

export const DialogMixins = clientEntry(import.meta.url, function DialogMixins(handle: Handle) {
  let dirty = false

  return () => (
    <dialog.Context>
      <div
        mix={dialog.onOpenChange((event) => {
          // An Escape or outside press while there are edits doesn't close it.
          if (!event.value && dirty && event.reason !== "close-press") {
            event.preventDefault()
          }
          if (event.value) {
            dirty = false
            handle.update()
          }
        })}
      >
        <button mix={dialog.trigger()}>Write a note</button>
        <div mix={dialog.backdrop()} />
        <div mix={dialog.content()}>
          <h2 mix={dialog.title()}>New note</h2>
          <p mix={dialog.description()}>While it has text, only Discard or Save close it.</p>
          <textarea
            aria-label="Note"
            rows={4}
            mix={on("input", (event) => {
              dirty = event.currentTarget.value !== ""
              handle.update()
            })}
          />
          <div mix={actions}>
            <button mix={dialog.close()}>Discard</button>
            <button mix={dialog.close({ value: "save" })} data-variant="solid">
              Save
            </button>
          </div>
        </div>
      </div>
    </dialog.Context>
  )
})
