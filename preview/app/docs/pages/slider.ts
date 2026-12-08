import { SliderDemo } from "../../demos/public/slider/basic.tsx"
import { SliderRange } from "../../demos/public/slider/range.tsx"
import { SliderVertical } from "../../demos/public/slider/vertical.tsx"
import { NativeSliderDemo } from "../../demos/public/slider/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description:
        "One thumb, a `slider.thumb({ index: 0 })` around the `slider.thumbInput()` range input that takes the keyboard. In a `field.Context`, `field.control()` goes before the thumb input, so the field's label names it. A reader component shows `slider.read(handle).slotState(\"value\").text`, and `slider.input()` submits the value.",
      component: SliderDemo,
      file: "slider/basic.tsx",
    },
    {
      title: "Range",
      description: "An array value gives a thumb per value, each `slider.thumb({ index })` with its own labelled `slider.thumbInput({ index })`; the field labels the slider's root. The value is formatted with Intl.NumberFormat options, and minStepsBetweenThumbs keeps the thumbs apart.",
      component: SliderRange,
      file: "slider/range.tsx",
    },
    {
      title: "Vertical and controlled",
      description: "Each slider here is controlled: its `slider.Context` gets `value`, and `slider.onValueChange()` stores the gain and calls handle.update().",
      component: SliderVertical,
      file: "slider/vertical.tsx",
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
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "The slider is an `<input type=\"range\">`: the browser moves it with the pointer and the keys. `slider.onValueChange()` hears each change, for the value beside the label and for the filled part of the track.",
        component: NativeSliderDemo,
        file: "slider/native.tsx",
      },
    ],
    styles: "slider/native.css",
    composition: `<Slider />`,
    notes: "One thumb only: a range input holds one value. CSS can't read that value, so the page writes it as `--slider-fill` for the track's filled part.",
  },
})
