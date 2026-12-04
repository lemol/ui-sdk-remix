import { ProgressMixins } from "../../demos/public/progress/mixins.tsx"
import { ProgressDemo } from "../../demos/public/progress/basic.tsx"
import { ProgressIndeterminate } from "../../demos/public/progress/indeterminate.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: inline("Start the upload. At 100 the parts get `data-complete`, for your styles to mark it done."),
      component: ProgressDemo,
      file: "progress/basic.tsx",
    },
    {
      title: "Indeterminate",
      description: inline("A `null` value means the progress isn't known: the parts get `data-indeterminate`, and `aria-valuenow` goes."),
      component: ProgressIndeterminate,
      file: "progress/indeterminate.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A setup checklist whose `progress.Context` gets the number of steps done as its `value` and the step count as `max`. A small reader calls `progress.read()` for the formatted percentage, and the indicator turns green from a `data-complete` the demo sets.",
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
