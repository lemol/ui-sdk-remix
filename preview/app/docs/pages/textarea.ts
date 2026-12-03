import { TextareaDemo } from "../../demos/public/textarea/basic.tsx"
import { TextareaComposer } from "../../demos/public/textarea/composer.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "textarea/textarea.css",
  examples: [
    {
      title: "Growing with its text",
      description:
        "With autoResize, the textarea grows and shrinks with its content, between its CSS min-height and max-height. Inside a Field, it takes the field's label and description.",
      component: TextareaDemo,
      file: "textarea/basic.tsx",
    },
    {
      title: "Submit on Enter",
      description:
        "With submitShortcut=\"enter\", Enter runs onSubmit and Shift+Enter adds a line, except while an input method is composing.",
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
})
