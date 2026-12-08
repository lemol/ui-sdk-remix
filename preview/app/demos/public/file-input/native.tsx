import { clientEntry, on, type Handle } from "remix/component"
import { fileInput } from "ui-sdk-remix/file-input/native"

const maxFiles = 4
const maxSize = 5 * 1024 * 1024

/** Why a file isn't taken, or nothing when it is. `accept` only filters the browser's chooser: a drop gets past it. */
function refusal(file: File, index: number): string | undefined {
  if (!file.type.startsWith("image/") && file.type !== "application/pdf") return "isn't an image or a PDF"
  if (file.size > maxSize) return "is bigger than 5 MB"
  if (index >= maxFiles) return "is one file too many"
  return undefined
}

const size = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`

export const NativeFileInputDemo = clientEntry(import.meta.url, function NativeFileInputDemo(handle: Handle) {
  let files: File[] = []
  let rejected: { file: File; why: string }[] = []

  function take(next: File[]) {
    files = []
    rejected = []
    for (const file of next) {
      const why = refusal(file, files.length)
      if (why) rejected.push({ file, why })
      else files.push(file)
    }
    handle.update()
  }

  return () => (
    <div class="file-field">
      <div class="file-dropzone">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 15V4m0 0L8 8m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <p>Drop files here or paste them</p>
        <p>Images or PDFs, up to 4 files of 5 MB each.</p>
        <span class="file-browse" aria-hidden="true">
          Browse files
        </span>
        {/* Controlled: the input holds the files the page kept, so a form submits those. */}
        <fileInput.Context value={files}>
          {/* The input covers the dropzone, unseen: a press opens the browser's chooser, and a drop lands on it. */}
          <input
            aria-label="Attachments"
            name="attachments"
            multiple
            accept="image/*,.pdf"
            mix={[
              fileInput.root(),
              fileInput.onValueChange((event) => take(event.value)),
              // A file input takes no paste by itself.
              on("paste", (event) => {
                const pasted = [...(event.clipboardData?.files ?? [])]
                if (pasted.length > 0) take([...files, ...pasted])
              }),
            ]}
          />
        </fileInput.Context>
      </div>
      {rejected.length > 0 && (
        <ul role="alert">
          {rejected.map(({ file, why }) => (
            <li key={file.name}>
              {file.name} {why}.
            </li>
          ))}
        </ul>
      )}
      <ul class="file-list">
        {files.map((file) => (
          <li key={`${file.name}:${file.size}:${file.lastModified}`}>
            <span>{file.name}</span>
            <span>{size(file.size)}</span>
            <button
              type="button"
              aria-label={`Remove ${file.name}`}
              mix={on("click", () => take(files.filter((other) => other !== file)))}
            />
          </li>
        ))}
      </ul>
    </div>
  )
})
