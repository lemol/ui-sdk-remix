import { ProgressMixins } from "../../demos/public/progress/mixins.tsx"
import { ProgressDemo } from "../../demos/public/progress/basic.tsx"
import { ProgressIndeterminate } from "../../demos/public/progress/indeterminate.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: inline(
        "Start the upload: the demo raises the `value` on `progress.Context`, and a small reader writes the percentage with `progress.read(handle)`. At 100 the parts get `data-complete`, for your styles to mark it done.",
      ),
      component: ProgressDemo,
      file: "progress/basic.tsx",
    },
    {
      title: "Indeterminate",
      description: inline("A `null` value on `progress.Context` means the progress isn't known: the parts get `data-indeterminate`, and `aria-valuenow` goes."),
      component: ProgressIndeterminate,
      file: "progress/indeterminate.tsx",
    },
    {
      title: "Setup checklist",
      description:
        "The number of steps done is the `value`, and the step count is `max`. The indicator turns green through `css()` once the demo's `data-complete` is on the root.",
      component: ProgressMixins,
      file: "progress/mixins.tsx",
    },
  ],
  composition: `<Progress value={…}>
  <ProgressLabel />
  <ProgressValue />
  <ProgressTrack>
    <ProgressIndicator />
  </ProgressTrack>
</Progress>`,
})
