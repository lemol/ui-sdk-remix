import { clientEntry } from "remix/component"
import { ImageCropper, ImageCropperImage, ImageCropperSelection, ImageCropperViewport, ImageCropperZoom } from "ui-sdk-remix/image-cropper"
import { landscape } from "./landscape.ts"

export const ImageCropperProfile = clientEntry(import.meta.url, function ImageCropperProfile() {
  return () => (
    <ImageCropper src={landscape} mode="frame" shape="circle" aspectRatio={1}>
      <ImageCropperViewport>
        <ImageCropperImage alt="Mountains over a lake at sunset" />
        <ImageCropperSelection />
      </ImageCropperViewport>
      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        Zoom
        <ImageCropperZoom style={{ flex: 1 }} />
      </label>
    </ImageCropper>
  )
})
