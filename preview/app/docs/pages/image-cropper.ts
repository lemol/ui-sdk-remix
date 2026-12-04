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
        "Drag the selection to move it and a handle to resize it, kept at 16:9 by `aspectRatio`. `onCropChange` reports the crop in the image's own pixels. The image is an SVG in `landscape.ts`, beside the demo.",
      ),
      component: ImageCropperDemo,
      file: "image-cropper/basic.tsx",
    },
    {
      title: "Profile picture",
      description: inline(
        "In `mode=\"frame\"` the selection stays put and the image pans and zooms under it. `shape=\"circle\"` marks it round, for your styles.",
      ),
      component: ImageCropperProfile,
      file: "image-cropper/profile.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Every part is a mixin on your own markup: eight `imageCropper.handle({ position })` divs, a `rotate()` button and two `flip({ direction })` buttons. The aspect ratio buttons change `aspectRatio` on `imageCropper.Context`, and `imageCropper.onCropCommit()` describes the crop once a drag or a key press ends.",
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
