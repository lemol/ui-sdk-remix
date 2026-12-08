import { TextareaDemo } from "../../demos/public/textarea/basic.tsx"
import { TextareaComposer } from "../../demos/public/textarea/composer.tsx"
import { NativeTextareaDemo } from "../../demos/public/textarea/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Growing with its text",
      description:
        "With `autoResize` on `textarea.Context`, the textarea grows and shrinks with its content, between its CSS min-height and max-height. It's the field's control too, `field.control()` before `textarea.root()`, so it takes the field's label and description. `textarea.onValueChange()` keeps the count.",
      component: TextareaDemo,
      file: "textarea/basic.tsx",
    },
    {
      title: "Submit on Enter",
      description:
        "With `submitShortcut=\"enter\"`, Enter runs the Context's `onSubmit` and Shift+Enter adds a line, except while an input method is composing. `onSubmit` stays a callback prop: it isn't a change, so it has no event.",
      component: TextareaComposer,
      file: "textarea/composer.tsx",
    },
  ],
  composition: `<Field>
  <FieldLabel />
  <Textarea />
</Field>`,
  keyboard: [
    ["Enter", "With submitShortcut=\"enter\", runs onSubmit, or submits the form."],
    ["Shift+Enter", "With submitShortcut=\"enter\", adds a line."],
    ["Mod+Enter", "With submitShortcut=\"mod+enter\", runs onSubmit, or submits the form."],
  ],
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "The textarea grows with its text through `field-sizing: content` in the stylesheet, so it needs no option for it. `textarea.onValueChange()` hears each change for the counter.",
        component: NativeTextareaDemo,
        file: "textarea/native.tsx",
      },
    ],
    styles: "textarea/native.css",
    composition: `<Textarea />`,
    notes: "Where the browser has no `field-sizing`, the textarea keeps its height and its resize handle.",
  },
})
