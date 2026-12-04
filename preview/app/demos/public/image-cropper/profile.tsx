import { clientEntry } from "remix/component"
import { imageCropper } from "ui-sdk-remix/image-cropper"
import { landscape } from "./landscape.ts"

export const ImageCropperProfile = clientEntry(import.meta.url, function ImageCropperProfile() {
  return () => (
    <imageCropper.Context src={landscape} mode="frame" shape="circle" aspectRatio={1}>
      <div mix={imageCropper.root()}>
        <div mix={imageCropper.viewport()}>
          <img alt="Mountains over a lake at sunset" mix={imageCropper.image()} />
          <div mix={imageCropper.selection()} />
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          Zoom
          <input style={{ flex: 1 }} mix={imageCropper.zoom()} />
        </label>
      </div>
    </imageCropper.Context>
  )
})
