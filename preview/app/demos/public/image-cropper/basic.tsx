import { clientEntry, type Handle } from "remix/component"
import {
  ImageCropper,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom,
} from "ui-sdk-remix/image-cropper"
import { landscape } from "./landscape.ts"

// Handles sit in the viewport, beside the selection: core places each on its edge or corner.
const handles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const

export const ImageCropperDemo = clientEntry(import.meta.url, function ImageCropperDemo(handle: Handle) {
  let crop = ""
  return () => (
    <ImageCropper
      class="cropper"
      src={landscape}
      aspectRatio={16 / 9}
      onCropChange={(next) => {
        crop = `${Math.round(next.width)} × ${Math.round(next.height)} at ${Math.round(next.x)}, ${Math.round(next.y)}`
        handle.update()
      }}
    >
      <ImageCropperViewport class="cropper-viewport">
        <ImageCropperImage class="cropper-image" alt="Mountains over a lake at sunset" />
        <ImageCropperSelection class="cropper-selection">
          <ImageCropperGrid class="cropper-grid" />
        </ImageCropperSelection>
        {handles.map((position) => (
          <ImageCropperHandle key={position} class="cropper-handle" position={position} />
        ))}
      </ImageCropperViewport>
      <div class="cropper-toolbar">
        <label class="cropper-zoom">
          Zoom
          <ImageCropperZoom class="cropper-range" />
        </label>
        <ImageCropperRotate class="cropper-button">Rotate</ImageCropperRotate>
        <ImageCropperFlip class="cropper-button">Flip</ImageCropperFlip>
      </div>
      <output class="cropper-output">{crop || "Drag the selection or its handles."}</output>
    </ImageCropper>
  )
})
