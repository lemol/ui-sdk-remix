import { clientEntry, type Handle } from "remix/component"
import { avatar } from "ui-sdk-remix/avatar"
import { fileInput } from "ui-sdk-remix/file-input"

export const FileInputAvatar = clientEntry(import.meta.url, function FileInputAvatar(handle: Handle) {
  let preview: string | undefined
  handle.signal.addEventListener("abort", () => preview && URL.revokeObjectURL(preview))

  return () => (
    <fileInput.Context name="avatar" accept="image/*">
      <div
        style={{ flexDirection: "row", alignItems: "center" }}
        mix={[
          fileInput.root(),
          fileInput.onValueChange((event) => {
            if (preview) URL.revokeObjectURL(preview)
            preview = event.value[0] ? URL.createObjectURL(event.value[0] as File) : undefined
            handle.update()
          }),
        ]}
      >
        <avatar.Context>
          <span mix={avatar.root()}>
            {preview && <img mix={avatar.image()} src={preview} alt="" />}
            <span aria-hidden="true" mix={avatar.fallback()}>
              AL
            </span>
          </span>
        </avatar.Context>
        <button mix={fileInput.trigger()}>{preview ? "Change photo" : "Upload photo"}</button>
        <span>A square image works best.</span>
        <input mix={fileInput.input()} />
      </div>
    </fileInput.Context>
  )
})
