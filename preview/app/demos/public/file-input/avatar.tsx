import { clientEntry, type Handle } from "remix/component"
import { Avatar, AvatarFallback, AvatarImage } from "ui-sdk-remix/avatar"
import { FileInput, FileInputTrigger } from "ui-sdk-remix/file-input"

export const FileInputAvatar = clientEntry(import.meta.url, function FileInputAvatar(handle: Handle) {
  let preview: string | undefined
  handle.signal.addEventListener("abort", () => preview && URL.revokeObjectURL(preview))

  return () => (
    <FileInput
      name="avatar"
      accept="image/*"
      style={{ flexDirection: "row", alignItems: "center" }}
      onValueChange={(files) => {
        if (preview) URL.revokeObjectURL(preview)
        preview = files[0] ? URL.createObjectURL(files[0]) : undefined
        handle.update()
      }}
    >
      <Avatar>
        {preview && <AvatarImage src={preview} alt="" />}
        <AvatarFallback aria-hidden="true">AL</AvatarFallback>
      </Avatar>
      <FileInputTrigger>{preview ? "Change photo" : "Upload photo"}</FileInputTrigger>
      <span>A square image works best.</span>
    </FileInput>
  )
})
