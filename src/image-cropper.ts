import { imageCropper as imageCropperPrimitive } from "@ui-sdk/core/image-cropper"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The image cropper, the Remix way: `imageCropper.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const imageCropper = createMixins(imageCropperPrimitive)

const parts = createParts(imageCropper, {
  root: "div",
  viewport: "div",
  image: "img",
  selection: "div",
  grid: "div",
  handle: "div",
  zoom: "input",
  rotate: "button",
  flip: "button",
})

/** Crops an image: drag or resize the selection, pan and zoom the image, rotate and flip it. @stable */
export const ImageCropper = parts.Root
/** The area the image is shown and panned in. @stable */
export const ImageCropperViewport = parts.Viewport
/** The image being cropped. @stable */
export const ImageCropperImage = parts.Image
/** The crop area, dragged to move it. @stable */
export const ImageCropperSelection = parts.Selection
/** Guide lines inside the selection. @stable */
export const ImageCropperGrid = parts.Grid
/** A handle on the selection's edge or corner that resizes it. @stable */
export const ImageCropperHandle = parts.Handle
/** A range input that zooms the image. @stable */
export const ImageCropperZoom = parts.Zoom
/** A button that rotates the image a quarter turn. @stable */
export const ImageCropperRotate = parts.Rotate
/** A button that flips the image, by `direction`. @stable */
export const ImageCropperFlip = parts.Flip

export { createImageCropperController } from "@ui-sdk/core/image-cropper"
export type * from "@ui-sdk/core/image-cropper"
