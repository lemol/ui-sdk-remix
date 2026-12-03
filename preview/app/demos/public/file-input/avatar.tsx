import { clientEntry, type Handle } from "remix/component"
import { FileInput, FileInputTrigger } from "ui-sdk-remix/file-input"

export const FileInputAvatar = clientEntry(import.meta.url, function FileInputAvatar(handle: Handle) {
  let preview: string | undefined
  handle.signal.addEventListener("abort", () => preview && URL.revokeObjectURL(preview))

  return () => (
    <FileInput
      class="file-avatar"
      name="avatar"
      accept="image/*"
      onValueChange={(files) => {
        if (preview) URL.revokeObjectURL(preview)
        preview = files[0] ? URL.createObjectURL(files[0]) : undefined
        handle.update()
      }}
    >
      <span class="file-avatar-image">
        {preview ? <img src={preview} alt="" /> : <span aria-hidden="true">AL</span>}
      </span>
      <div class="file-avatar-text">
        <FileInputTrigger class="file-button">{preview ? "Change photo" : "Upload photo"}</FileInputTrigger>
        <span class="file-hint">A square image works best.</span>
      </div>
    </FileInput>
  )
})
