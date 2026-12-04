import { avatar as avatarPrimitive } from "@ui-sdk/core/avatar"
import { createMixins, createParts } from "./primitive.tsx"

/**
 * The avatar, the Remix way: `avatar.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const avatar = createMixins(avatarPrimitive)

const parts = createParts(avatar, { root: "span", image: "img", fallback: "span" })

/** An image of a person or thing, with a fallback while it loads or when it fails. @stable */
export const Avatar = parts.Root
/** The image, shown once it loads. @stable */
export const AvatarImage = parts.Image
/** What shows until the image loads, after an optional `delay`. @stable */
export const AvatarFallback = parts.Fallback

export type * from "@ui-sdk/core/avatar"
