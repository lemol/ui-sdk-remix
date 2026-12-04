import { clientEntry, type Handle } from "remix/component"
import { imageCropper } from "ui-sdk-remix/image-cropper"
import { landscape } from "./landscape.ts"

// Handles sit in the viewport, beside the selection: core places each on its edge or corner.
const handles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const

export const ImageCropperDemo = clientEntry(import.meta.url, function ImageCropperDemo(handle: Handle) {
  let crop = ""
  return () => (
    <imageCropper.Context
      src={landscape}
      aspectRatio={16 / 9}
      onCropChange={(next) => {
        crop = `${Math.round(next.width)} × ${Math.round(next.height)} at ${Math.round(next.x)}, ${Math.round(next.y)}`
        handle.update()
      }}
    >
      <div mix={imageCropper.root()}>
        <div mix={imageCropper.viewport()}>
          <img alt="Mountains over a lake at sunset" mix={imageCropper.image()} />
          <div mix={imageCropper.selection()}>
            <div mix={imageCropper.grid()} />
          </div>
          {handles.map((position) => (
            <div key={position} mix={imageCropper.handle({ position })} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", flex: 1 }}>
            Zoom
            <input style={{ flex: 1 }} mix={imageCropper.zoom()} />
          </label>
          <button mix={imageCropper.rotate()}>Rotate</button>
          <button mix={imageCropper.flip()}>Flip</button>
        </div>
        <output>{crop || "Drag the selection or its handles."}</output>
      </div>
    </imageCropper.Context>
  )
})
