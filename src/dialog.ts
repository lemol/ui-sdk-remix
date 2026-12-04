import { alertDialog as alertDialogPrimitive, dialog as dialogPrimitive } from "@ui-sdk/core/dialog"
import { sheetContent, shortcutParts } from "./internal/menus-popup.tsx"
import { createMixins, createParts } from "./primitive.tsx"

const tags = {
  trigger: "button",
  backdrop: "div",
  content: "div",
  title: "h2",
  description: "p",
  close: "button",
  shortcut: "span",
} as const

/**
 * The dialog, the Remix way: `dialog.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const dialog = createMixins(dialogPrimitive)

/**
 * The alert dialog, the Remix way: `alertDialog.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const alertDialog = createMixins(alertDialogPrimitive)

const parts = createParts(dialog, tags)
const shortcuts = shortcutParts(dialogPrimitive, "Dialog", parts.Trigger)

/**
 * A window over the page, modal unless told otherwise. The root renders no
 * element. Content renders where it's written and goes into the browser's
 * top layer as it opens; the rest of the page goes inert while it's modal.
 * @stable
 */
export const Dialog = parts.Root
/**
 * The button that opens the dialog. Given the root's `controller`, it works
 * outside the root too.
 * @stable
 */
export const DialogTrigger = shortcuts.Trigger as typeof parts.Trigger
/** The layer behind the dialog. @stable */
export const DialogBackdrop = parts.Backdrop
/** The dialog itself. Shown as a sheet, it scrolls in a viewport of its own. @stable */
export const DialogContent = sheetContent(dialogPrimitive, parts.Content) as typeof parts.Content
/** The dialog's title, which names it. @stable */
export const DialogTitle = parts.Title
/** The dialog's description. @stable */
export const DialogDescription = parts.Description
/** A button that closes the dialog, with its `value` as the result. @stable */
export const DialogClose = parts.Close
/** A keyboard shortcut's keys, as text: the trigger's `shortcut` unless given its own. @stable */
export const DialogShortcut = shortcuts.Shortcut as typeof parts.Shortcut

const alertParts = createParts(alertDialog, tags)
const alertShortcuts = shortcutParts(alertDialogPrimitive, "AlertDialog", alertParts.Trigger)

/** A dialog that asks for a decision and can't be dismissed by an outside press. @stable */
export const AlertDialog = alertParts.Root
/** The button that opens the alert dialog. @stable */
export const AlertDialogTrigger = alertShortcuts.Trigger as typeof alertParts.Trigger
/** The layer behind the alert dialog. @stable */
export const AlertDialogBackdrop = alertParts.Backdrop
/** The alert dialog itself. @stable */
export const AlertDialogContent = alertParts.Content
/** The alert dialog's title. @stable */
export const AlertDialogTitle = alertParts.Title
/** The alert dialog's description. @stable */
export const AlertDialogDescription = alertParts.Description
/** A button that closes the alert dialog with its `value`. @stable */
export const AlertDialogClose = alertParts.Close
/** A keyboard shortcut's keys, as text: the trigger's `shortcut` unless given its own. @stable */
export const AlertDialogShortcut = alertShortcuts.Shortcut as typeof alertParts.Shortcut

export { confirm, createAlertDialogController, createConfirm, createDialogController } from "@ui-sdk/core/dialog"
export type * from "@ui-sdk/core/dialog"
