import { ImageCropperMixins } from "../../demos/public/image-cropper/mixins.tsx"
import { ImageCropperDemo } from "../../demos/public/image-cropper/basic.tsx"
import { ImageCropperProfile } from "../../demos/public/image-cropper/profile.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: inline(
        "Drag the selection to move it and a handle to resize it, kept at 16:9 by `aspectRatio` on `imageCropper.Context`. Each handle is a div made `imageCropper.handle({ position })`, the zoom is a range input made `imageCropper.zoom()`, and `onCropChange` reports the crop in the image's own pixels. The image is an SVG in `landscape.ts`, beside the demo.",
      ),
      component: ImageCropperDemo,
      file: "image-cropper/basic.tsx",
    },
    {
      title: "Profile picture",
      description: inline(
        "With `mode=\"frame\"` on `imageCropper.Context`, the selection stays put and the image pans and zooms under it. `shape=\"circle\"` marks it round, for your styles.",
      ),
      component: ImageCropperProfile,
      file: "image-cropper/profile.tsx",
    },
    {
      title: "Aspect ratios and flips",
      description:
        "The aspect ratio buttons change `aspectRatio` on `imageCropper.Context`. Two buttons made `imageCropper.flip({ direction })` mirror the image each way, and `imageCropper.onCropCommit()` on the root describes the crop once a drag, a key press or a button's change ends.",
      component: ImageCropperMixins,
      file: "image-cropper/mixins.tsx",
    },
  ],
  composition: `<ImageCropper src="…">
  <ImageCropperViewport>
    <ImageCropperImage />
    <ImageCropperSelection>
      <ImageCropperGrid />
    </ImageCropperSelection>
    <ImageCropperHandle position="nw" />
  </ImageCropperViewport>
  <ImageCropperZoom />
  <ImageCropperRotate />
  <ImageCropperFlip />
</ImageCropper>`,
  keyboard: [
    ["ArrowLeft ArrowRight ArrowUp ArrowDown", "On the selection, moves it. On a handle, resizes from that edge or corner. With Shift, by a larger step."],
    ["+ -", "On the selection, zooms in or out."],
    ["R", "On the selection, rotates a quarter turn clockwise; with Shift, counterclockwise."],
  ],
})
