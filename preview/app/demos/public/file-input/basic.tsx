import { clientEntry, type Handle } from "remix/component"
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
  type FileRejection,
} from "ui-sdk-remix/file-input"

const reasons: Record<string, string> = {
  "file-type": "isn't an image or a PDF",
  "file-too-large": "is bigger than 5 MB",
  "too-many-files": "is one file too many",
}

export const FileInputDemo = clientEntry(import.meta.url, function FileInputDemo(handle: Handle) {
  let rejected: FileRejection[] = []

  return () => (
    <FileInput
      class="file-input"
      name="attachments"
      multiple
      accept="image/*,.pdf"
      maxSize={5 * 1024 * 1024}
      maxFiles={4}
      onValueChange={() => {
        rejected = []
        handle.update()
      }}
      onReject={(files) => {
        rejected = files
        handle.update()
      }}
    >
      <FileInputDropzone class="file-dropzone">
        <svg class="file-dropzone-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 15V4m0 0L8 8m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <p class="file-dropzone-text">
          Drop files here, paste them, or <FileInputTrigger class="file-trigger">browse</FileInputTrigger>
        </p>
        <p class="file-hint">Images or PDFs, up to 4 files of 5 MB each.</p>
      </FileInputDropzone>
      {rejected.length > 0 && (
        <ul class="file-errors" role="alert">
          {rejected.map(({ file, reasons: why }) => (
            <li key={file.name}>
              {file.name} {reasons[why[0]!] ?? "was rejected"}.
            </li>
          ))}
        </ul>
      )}
      <FileInputList class="file-list">
        <FileInputItem class="file-item">
          {(state) => (
            <>
              <span class="file-name">{state.file.name}</span>
              <span class="file-size">{formatFileSize(state.file.size)}</span>
              <FileInputItemRemove class="file-remove" aria-label={`Remove ${state.file.name}`}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                </svg>
              </FileInputItemRemove>
            </>
          )}
        </FileInputItem>
      </FileInputList>
    </FileInput>
  )
})
