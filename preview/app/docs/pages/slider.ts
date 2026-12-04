import { SliderMixins } from "../../demos/public/slider/mixins.tsx"
import { SliderDemo } from "../../demos/public/slider/basic.tsx"
import { SliderRange } from "../../demos/public/slider/range.tsx"
import { SliderVertical } from "../../demos/public/slider/vertical.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    { title: "Basic", component: SliderDemo, file: "slider/basic.tsx" },
    {
      title: "Range",
      description: "An array value gives a thumb per value. The value is formatted with Intl.NumberFormat options, and minStepsBetweenThumbs keeps the thumbs apart.",
      component: SliderRange,
      file: "slider/range.tsx",
    },
    {
      title: "Vertical and controlled",
      description: "Each slider here is controlled: onValueChange stores the gain and calls handle.update().",
      component: SliderVertical,
      file: "slider/vertical.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "A range with two thumbs, each a `slider.thumb({ index })` around a `slider.thumbInput({ index })`, the range input that holds its value. `slider.onValueCommit()` fires when a drag or key press ends.",
      component: SliderMixins,
      file: "slider/mixins.tsx",
    },
  ],
  composition: `<Slider>
  <SliderValue />
  <SliderControl>
    <SliderTrack>
      <SliderIndicator />
      <SliderThumb />
    </SliderTrack>
  </SliderControl>
</Slider>`,
  keyboard: [
    ["ArrowRight ArrowUp", "Increases the focused thumb's value by `step`."],
    ["ArrowLeft ArrowDown", "Decreases it by `step`."],
    ["PageUp PageDown", "Changes it by `largeStep`."],
    ["Shift+Arrow", "Changes it by `largeStep` too."],
    ["Home End", "Sets it to the minimum or maximum."],
  ],
})
