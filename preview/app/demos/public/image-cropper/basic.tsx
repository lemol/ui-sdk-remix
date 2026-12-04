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
      src={landscape}
      aspectRatio={16 / 9}
      onCropChange={(next) => {
        crop = `${Math.round(next.width)} × ${Math.round(next.height)} at ${Math.round(next.x)}, ${Math.round(next.y)}`
        handle.update()
      }}
    >
      <ImageCropperViewport>
        <ImageCropperImage alt="Mountains over a lake at sunset" />
        <ImageCropperSelection>
          <ImageCropperGrid />
        </ImageCropperSelection>
        {handles.map((position) => (
          <ImageCropperHandle key={position} position={position} />
        ))}
      </ImageCropperViewport>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", flex: 1 }}>
          Zoom
          <ImageCropperZoom style={{ flex: 1 }} />
        </label>
        <ImageCropperRotate>Rotate</ImageCropperRotate>
        <ImageCropperFlip>Flip</ImageCropperFlip>
      </div>
      <output>{crop || "Drag the selection or its handles."}</output>
    </ImageCropper>
  )
})
