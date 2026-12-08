import { RatingMixins } from "../../demos/public/rating/mixins.tsx"
import { RatingDemo } from "../../demos/public/rating/basic.tsx"
import { RatingHalf } from "../../demos/public/rating/half.tsx"
import { NativeRatingDemo } from "../../demos/public/rating/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "Hover previews a score, and a click or the arrow keys pick it. Each star is an element made by `rating.item({ index })`, holding its `rating.radio()` and native `rating.input()`; its --rating-fill says how much of it to fill. `rating.onValueChange()` stores the controlled value.",
      component: RatingDemo,
      file: "rating/basic.tsx",
    },
    {
      title: "Half stars, read-only",
      description: "With step={0.5}, each star holds two radios, one for its half and one for its whole. readOnly shows the score as an image.",
      component: RatingHalf,
      file: "rating/half.tsx",
    },
    {
      title: "Clearable, with a hover preview",
      description:
        "A reader component calls `rating.read(handle).slotState(\"root\")` to name the score under the pointer, and `rating.onValueChange()` reports each change, including clearing it with `deselectable`.",
      component: RatingMixins,
      file: "rating/mixins.tsx",
    },
  ],
  composition: `<Rating>
  <RatingItem />
</Rating>`,
  keyboard: [
    ["ArrowRight ArrowUp", "Raises the score by `step`."],
    ["ArrowLeft ArrowDown", "Lowers it by `step`."],
    ["Home End", "Sets the lowest or highest score."],
  ],
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "A `<fieldset>` of radios, one per star. The value is a number, and the stylesheet fills the stars up to the checked one.",
        component: NativeRatingDemo,
        file: "rating/native.tsx",
      },
    ],
    styles: "rating/native.css",
    composition: `<Rating>
  <label>
    <input type="radio" />
  </label>
</Rating>`,
    notes: "Whole stars only: a radio is checked or it isn't.",
  },
})
