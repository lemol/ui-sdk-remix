import { clientEntry, type Handle } from "remix/component"
import { fileInput, fileKey, formatFileSize, type FileRejection } from "ui-sdk-remix/file-input"

const reasons: Record<string, string> = {
  "file-type": "isn't an image or a PDF",
  "file-too-large": "is bigger than 5 MB",
  "too-many-files": "is one file too many",
}

/** The picked files, read from the nearest file input: an item per file, each with a remove button. */
function Files(handle: Handle) {
  return () =>
    fileInput.read(handle).state.value.map((file) => (
      <fileInput.ItemContext key={fileKey(file)} file={file} value={fileKey(file)}>
        <div mix={fileInput.item()}>
          <span>{file.name}</span>
          <span>{formatFileSize(file.size)}</span>
          <button aria-label={`Remove ${file.name}`} mix={fileInput.itemRemove()} />
        </div>
      </fileInput.ItemContext>
    ))
}

export const FileInputDemo = clientEntry(import.meta.url, function FileInputDemo(handle: Handle) {
  let rejected: FileRejection[] = []

  return () => (
    <fileInput.Context
      name="attachments"
      multiple
      accept="image/*,.pdf"
      maxSize={5 * 1024 * 1024}
      maxFiles={4}
      // `onReject` stays a callback: it isn't a change, so there's no event for it.
      onReject={(files) => {
        rejected = files
        handle.update()
      }}
    >
      <div
        mix={[
          fileInput.root(),
          fileInput.onValueChange(() => {
            rejected = []
            handle.update()
          }),
        ]}
      >
        <div mix={fileInput.dropzone()}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 15V4m0 0L8 8m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <p>Drop files here or paste them</p>
          <p>Images or PDFs, up to 4 files of 5 MB each.</p>
          <button mix={fileInput.trigger()}>Browse files</button>
        </div>
        {rejected.length > 0 && (
          <ul role="alert">
            {rejected.map(({ file, reasons: why }) => (
              <li key={file.name}>
                {file.name} {reasons[why[0]!] ?? "was rejected"}.
              </li>
            ))}
          </ul>
        )}
        <div mix={fileInput.list()}>
          <Files />
        </div>
        <input mix={fileInput.input()} />
      </div>
    </fileInput.Context>
  )
})
