import { clientEntry, css, on, type Handle } from "remix/component"
import { imageCropper, type ImageCrop } from "ui-sdk-remix/image-cropper"
import { landscape } from "./landscape.ts"

const handles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const

const ratios = [
  { label: "Free", value: undefined },
  { label: "16:9", value: 16 / 9 },
  { label: "1:1", value: 1 },
]

const tool = css({
  padding: "0.25rem 0.625rem",
  border: "1px solid var(--ui-input)",
  borderRadius: "var(--ui-radius)",
  background: "var(--ui-background)",
  color: "inherit",
  font: "inherit",
  '&[aria-pressed="true"]': { background: "var(--ui-foreground)", color: "var(--ui-background)" },
})

const toolbar = css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" })

/** The committed crop, in words. */
function describe(crop: Required<ImageCrop>) {
  const turned = crop.rotation ? `, turned ${crop.rotation}°` : ""
  const mirrored = crop.flipX || crop.flipY ? ", mirrored" : ""
  return `${Math.round(crop.width)} × ${Math.round(crop.height)} from ${Math.round(crop.x)}, ${Math.round(crop.y)}${turned}${mirrored}`
}

export const ImageCropperMixins = clientEntry(import.meta.url, function ImageCropperMixins(handle: Handle) {
  let ratio: number | undefined = 16 / 9
  let committed = "Drag the selection, or a handle, then let go."

  return () => (
    <imageCropper.Context src={landscape} aspectRatio={ratio}>
      <div
        mix={[
          imageCropper.root(),
          imageCropper.onCropCommit((event) => {
            committed = describe(event.value as Required<ImageCrop>)
            handle.update()
          }),
        ]}
      >
        <div mix={toolbar} role="group" aria-label="Aspect ratio">
          {ratios.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={ratio === option.value}
              mix={[
                tool,
                on("click", () => {
                  ratio = option.value
                  handle.update()
                }),
              ]}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div mix={imageCropper.viewport()}>
          <img alt="Mountains over a lake at sunset" mix={imageCropper.image()} />
          <div mix={imageCropper.selection()}>
            <div mix={imageCropper.grid()} />
          </div>
          {handles.map((position) => (
            <div key={position} mix={imageCropper.handle({ position })} />
          ))}
        </div>
        <div mix={toolbar}>
          <button mix={[tool, imageCropper.rotate()]}>Rotate</button>
          <button mix={[tool, imageCropper.flip({ direction: "horizontal" })]}>Flip ↔</button>
          <button mix={[tool, imageCropper.flip({ direction: "vertical" })]}>Flip ↕</button>
        </div>
        <output>{committed}</output>
      </div>
    </imageCropper.Context>
  )
})
