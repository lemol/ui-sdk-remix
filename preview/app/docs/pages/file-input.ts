import { FileInputAvatar } from "../../demos/public/file-input/avatar.tsx"
import { FileInputDemo } from "../../demos/public/file-input/basic.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "file-input/file-input.css",
  examples: [
    {
      title: "Basic",
      description: "Drop, paste or browse for files. accept, maxSize and maxFiles check them; onReject hears the ones that fail and why. The list renders its children once per file.",
      component: FileInputDemo,
      file: "file-input/basic.tsx",
    },
    {
      title: "One image",
      description: "Without multiple, a new file replaces the old one. Here it's previewed with an object URL.",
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
  notes: "`FileInputList` renders its children once per picked file, and `FileInputItem` and `FileInputItemRemove` read their file from it, so neither needs a `file` prop inside the list. An item's children can be a function of its state, which holds the file.",
})
