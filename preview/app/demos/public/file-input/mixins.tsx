// The key core gives each file, which its item takes as `value` for the list's one tab stop.
import { clientEntry, type Handle } from "remix/component"
import { fileInput, fileKey, formatFileSize } from "ui-sdk-remix/file-input"

/** The picked files, read from the nearest file input, each an item with a remove button. */
function Files(handle: Handle) {
  return () =>
    fileInput.read(handle).state.value.map((file) => (
      <fileInput.ItemContext key={fileKey(file)} file={file} value={fileKey(file)}>
        <div mix={fileInput.item()}>
          <span>{file.name}</span>
          <span>{formatFileSize(file.size)}</span>
          <button mix={fileInput.itemRemove()} />
        </div>
      </fileInput.ItemContext>
    ))
}

export const FileInputMixins = clientEntry(import.meta.url, function FileInputMixins(handle: Handle) {
  let total = 0

  return () => (
    <fileInput.Context name="receipts" multiple accept="image/*,.pdf" maxFiles={3}>
      <div
        mix={[
          fileInput.root(),
          fileInput.onValueChange((event) => {
            total = event.value.reduce((sum, file) => sum + file.size, 0)
            handle.update()
          }),
        ]}
      >
        <button mix={fileInput.trigger()}>Attach receipts</button>
        <input mix={fileInput.input()} />
        <div mix={fileInput.list()}>
          <Files />
        </div>
        <p>
          <small>Up to 3 images or PDFs. Attached: {formatFileSize(total)}.</small>
        </p>
      </div>
    </fileInput.Context>
  )
})
