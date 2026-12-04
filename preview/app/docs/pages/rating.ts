import { RatingMixins } from "../../demos/public/rating/mixins.tsx"
import { RatingDemo } from "../../demos/public/rating/basic.tsx"
import { RatingHalf } from "../../demos/public/rating/half.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "Hover previews a score, and a click or the arrow keys pick it. A RatingItem is repeated for every star; its --rating-fill says how much of it to fill.",
      component: RatingDemo,
      file: "rating/basic.tsx",
    },
    {
      title: "Half stars, read-only",
      description: "With step={0.5}, each star holds two radios. readOnly shows the score as an image.",
      component: RatingHalf,
      file: "rating/half.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Each star is a span made by `rating.item({ index })`, holding the radio and native input that choose it. A reader component calls `rating.read(handle).slotState(\"root\")` to name the score under the pointer, and `rating.onValueChange()` reports each change, including clearing it with `deselectable`.",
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
})
