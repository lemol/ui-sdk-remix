import {
  fileInput as fileInputPrimitive,
  type FileInputItemProps,
  type FileInputItemRemoveState,
  type FileInputItemState,
  type FileInputOptions,
  type FileInputState,
  type FileInputTriggerProps,
  type FileLike,
} from "@ui-sdk/core/file-input"
import { fileKey, schemaOf } from "@ui-sdk/core/renderer"
import type { Handle, RemixNode } from "remix/component"
import { FieldContext, useFieldControl, withMix } from "./internal/field-context.ts"
import { splitOptions } from "./internal/inputs-shared.tsx"
import {
  createContext,
  createMixins, createParts,
  provideController,
  usePart,
  usePrimitive,
  type PartProps,
} from "./primitive.tsx"

const optionKeys = [...Object.keys(schemaOf(fileInputPrimitive).options), "capture"]
/**
 * The file input, the Remix way: `fileInput.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const fileInput = createMixins(fileInputPrimitive)

const parts = createParts(fileInput, { trigger: "button", dropzone: "div" })

const FileContext = createContext<FileLike | null>("UiSdkFile")

function useItemFile(handle: Handle<any, any>, part: string, own: FileLike | undefined): FileLike {
  const file = own ?? FileContext.get(handle)
  if (!file) {
    throw new Error(`<${part}> must be used inside <FileInputList>, or be given a file.`)
  }
  return file
}

type DivProps<State> = Omit<PartProps<"div", State>, "defaultValue" | "onChange" | "onSelect" | "onDrop">
type ButtonProps<State> = Omit<PartProps<"button", State>, "name" | "form" | "value" | "onSelect">

export type FileInputProps = FileInputOptions & DivProps<FileInputState>

/**
 * Picks files with a native file input, a trigger, a dropzone or a paste,
 * checks them against `accept` and the size and count rules, and submits
 * them with its form. Inside a Field it takes the field's name and disabled
 * state, and its trigger the field's label.
 * @stable
 */
export function FileInput(handle: Handle<FileInputProps>) {
  const owner = usePrimitive(handle, fileInputPrimitive, () => {
    const [options] = splitOptions(handle.props, optionKeys)
    const field = FieldContext.get(handle)
    return {
      ...options,
      disabled: options.disabled || field?.disabled,
      name: options.name ?? field?.name,
    } as never
  })
  const root = usePart(handle, owner, "root", "div")
  return () => {
    const [options, props] = splitOptions(handle.props, optionKeys)
    provideController(handle, options.controller, owner)
    const { children, ...rest } = props
    const content = (state: FileInputState) => (
      <>
        {typeof children === "function" ? children(state) : children}
        <input mix={owner.part("input")} />
      </>
    )
    return root.render({}, { ...rest, children: content } as never)
  }
}

/**
 * A button that opens the file picker. Outside its FileInput it connects
 * through `controller`. Inside a Field it takes the field's id and label.
 * @stable
 */
export function FileInputTrigger(handle: Handle<ButtonProps<FileInputState> & FileInputTriggerProps>) {
  return () => {
    const field = useFieldControl(handle)
    const props = handle.props as Record<string, any>
    return <parts.Trigger {...(props as {})} mix={withMix(props.mix, field?.mix(props))} />
  }
}

/** An area files can be dropped on, or pasted into while focused. @stable */
export const FileInputDropzone = parts.Dropzone

/** The picked files: renders its children once per file, which its items and remove buttons read. @stable */
export function FileInputList(handle: Handle<Omit<DivProps<FileInputState>, "children"> & { children?: RemixNode }>) {
  const list = usePart(handle, fileInputPrimitive, "list", "div")
  return () => {
    const { children, ...props } = handle.props
    const items = (state: FileInputState) =>
      state.value.map((file) => (
        <FileContext.Provider key={fileKey(file)} value={file}>
          {children}
        </FileContext.Provider>
      ))
    return list.render({}, { ...props, children: items } as never)
  }
}

/** A picked file, from its list or given as `file`. @stable */
export function FileInputItem(handle: Handle<DivProps<FileInputItemState> & Partial<FileInputItemProps>>) {
  const item = usePart(handle, fileInputPrimitive, "item", "div")
  return () => {
    const { file: own, ...props } = handle.props
    const file = useItemFile(handle, "FileInputItem", own)
    return (
      <FileContext.Provider value={file}>
        {item.render({ file: file as File, value: fileKey(file) }, props as never)}
      </FileContext.Provider>
    )
  }
}

/** Removes its file from the picked files. @stable */
export function FileInputItemRemove(
  handle: Handle<ButtonProps<FileInputItemRemoveState> & Partial<FileInputItemProps>>,
) {
  const remove = usePart(handle, fileInputPrimitive, "item-remove", "button")
  return () => {
    const { file: own, ...props } = handle.props
    const file = useItemFile(handle, "FileInputItemRemove", own)
    return remove.render({ file: file as File, value: fileKey(file) }, props as never)
  }
}

export { createFileInputController, formatFileSize, relativePath } from "@ui-sdk/core/file-input"
/** A file's key: an item's `value`, for `fileInput.item()` or `fileInput.ItemContext`. @stable */
export { fileKey } from "@ui-sdk/core/renderer"
export type * from "@ui-sdk/core/file-input"
