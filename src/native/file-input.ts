import { controlController, nativeControl, typed, type ControlController, type ControlOptions } from "../internal/native-control.ts"
import { createMixins, createParts } from "../primitive.tsx"

/** Why its value changed: someone changed it, its form was reset, or a controller or an `api` call set it. @stable */
export type FileInputValueChangeReason = "input-change" | "reset" | "imperative"
/** The options it takes. @stable */
export type FileInputOptions = ControlOptions<File[], FileInputValueChangeReason>
/** Reads and sets it from outside. @stable */
export type FileInputController = ControlController<File[]>
/** Creates a controller for it. @stable */
export const createFileInputController = (): FileInputController => controlController<File[]>()

const field = (el: HTMLElement) => el as HTMLInputElement

/**
 * The native file input: an `<input type="file">`, with the browser's own
 * chooser, `accept`, `multiple` and drop target. Its value is the chosen
 * files. `fileInput.Context` reports and controls it, like removing one file
 * from the list, and the part is a mixin on the input you write.
 * @stable
 */
export const fileInput = createMixins(
  nativeControl<File[], "input-change">({
    name: "file-input",
    tag: "input",
    empty: [] as File[],
    event: "change",
    read: (el) => [...(field(el).files ?? [])],
    write: (el, value) => {
      // A file input takes files only as a list of its own kind.
      const list = new DataTransfer()
      for (const file of value) {
        list.items.add(file)
      }
      field(el).files = list.files
    },
    cause: typed,
    attrs: () => ({ type: "file" }),
  }),
)

/** An `<input type="file">`. @stable */
export const FileInput = createParts(fileInput, { root: "input" }).Root
