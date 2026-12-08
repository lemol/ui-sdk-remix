import { FileInputAvatar } from "../../demos/public/file-input/avatar.tsx"
import { FileInputDemo } from "../../demos/public/file-input/basic.tsx"
import { NativeFileInputDemo } from "../../demos/public/file-input/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "Drop on `fileInput.dropzone()`, paste, or browse with `fileInput.trigger()`. `accept`, `maxSize` and `maxFiles` check the files, and the Context's `onReject` callback hears the ones that fail and why. A reader renders the list from `fileInput.read()`: an item per file, inside a `fileInput.ItemContext` that gives the item and its remove button the file.",
      component: FileInputDemo,
      file: "file-input/basic.tsx",
    },
    {
      title: "One image",
      description: "Without `multiple`, a new file replaces the old one. `fileInput.onValueChange()` previews it in an avatar, with an object URL.",
      component: FileInputAvatar,
      file: "file-input/avatar.tsx",
    },
  ],
  composition: `<FileInput>
  <FileInputDropzone>
    <FileInputTrigger />
  </FileInputDropzone>
  <FileInputList>
    <FileInputItem>
      <FileInputItemRemove />
    </FileInputItem>
  </FileInputList>
</FileInput>`,
  keyboard: [
    ["Enter Space", "On the trigger, opens the file picker."],
    ["Ctrl+V", "On a focused dropzone, pastes files from the clipboard."],
  ],
  notes: "With mixins, render the list yourself from `fileInput.read(handle).state.value`. Give each item's `fileInput.ItemContext` the `file` and `fileKey(file)` as its `value`: the key keeps the list's one tab stop, and `fileInput.itemRemove()` inside reads its file from the Context. Put the native `<input mix={fileInput.input()} />` in the root: the trigger opens it and the form submits it.",
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "An `<input type=\"file\">` over the dropzone, unseen: the browser opens its chooser on a press, and takes the files dropped on the input. The value is a `File[]`. It's controlled here, so the input holds only the files the page kept, and a form submits those.",
        component: NativeFileInputDemo,
        file: "file-input/native.tsx",
      },
    ],
    styles: "file-input/native.css",
    composition: `<FileInput />`,
    notes: "One part only: there are no Dropzone, List or Item parts and no `maxSize` or `maxFiles`, so the limits, the list and the paste are the page's. `accept` filters the browser's chooser, not a drop.",
  },
})
