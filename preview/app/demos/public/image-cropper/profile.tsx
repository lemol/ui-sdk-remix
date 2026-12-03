import { clientEntry } from "remix/component"
import { ImageCropper, ImageCropperImage, ImageCropperSelection, ImageCropperViewport, ImageCropperZoom } from "ui-sdk-remix/image-cropper"
import { landscape } from "./landscape.ts"

export const ImageCropperProfile = clientEntry(import.meta.url, function ImageCropperProfile() {
  return () => (
    <ImageCropper class="cropper cropper-profile" src={landscape} mode="frame" shape="circle" aspectRatio={1}>
      <ImageCropperViewport class="cropper-viewport">
        <ImageCropperImage class="cropper-image" alt="Mountains over a lake at sunset" />
        <ImageCropperSelection class="cropper-selection" />
      </ImageCropperViewport>
      <label class="cropper-zoom">
        Zoom
        <ImageCropperZoom class="cropper-range" />
      </label>
    </ImageCropper>
  )
})
