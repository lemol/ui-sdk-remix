import { ColorPickerMixins } from "../../demos/public/color-picker/mixins.tsx"
import { ColorPickerDemo } from "../../demos/public/color-picker/basic.tsx"
import { ColorPickerChannels } from "../../demos/public/color-picker/channels.tsx"
import { NativeColorPickerDemo } from "../../demos/public/color-picker/native.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Basic",
      description: "Drag the area for saturation and brightness, the sliders for hue and alpha, type any CSS color, or pick a preset. Each slider is a `colorPicker.slider()` in a `colorPicker.SliderContext` that names its channel, each preset a `colorPicker.swatchItem({ value })`, and `colorPicker.hiddenInput()` submits the color.",
      component: ColorPickerDemo,
      file: "color-picker/basic.tsx",
    },
    {
      title: "OKLCH channels",
      description: "space=\"oklch\" edits lightness, chroma and hue, each with a slider and a number input. The value is written in OKLCH. Each slider is a `colorPicker.slider()` in a `colorPicker.SliderContext` that names its channel, and each number input a `colorPicker.channelInput({ channel })`.",
      component: ColorPickerChannels,
      file: "color-picker/channels.tsx",
    },
    {
      title: "Saved on commit",
      description:
        "An HSL picker whose `colorPicker.hiddenInput()` the form submits. `colorPicker.onValueCommit()` hears a color once a drag or an edit ends.",
      component: ColorPickerMixins,
      file: "color-picker/mixins.tsx",
    },
  ],
  composition: `<ColorPicker>
  <ColorPickerArea>
    <ColorPickerAreaThumb />
  </ColorPickerArea>
  <ColorPickerSlider channel="hue">
    <ColorPickerSliderThumb />
  </ColorPickerSlider>
  <ColorPickerSwatch />
  <ColorPickerInput />
  <ColorPickerChannelInput channel="hue" />
  <ColorPickerEyeDropper />
  <ColorPickerSwatches>
    <ColorPickerSwatchItem value="…" />
  </ColorPickerSwatches>
</ColorPicker>`,
  keyboard: [
    ["ArrowLeft ArrowRight", "Moves the focused thumb along its channel."],
    ["ArrowUp ArrowDown", "Moves the area thumb along its other channel, or a slider thumb along its own."],
    ["Shift+Arrow", "Moves a slider thumb ten times as far."],
    ["Home End", "Sets a slider's channel to its minimum or maximum."],
  ],
  native: {
    examples: [
      {
        title: "Basic",
        description:
          "An `<input type=\"color\">` drawn as a swatch: a press opens the browser's own color picker. The value is `#rrggbb`. The text field and the presets beside it are the page's, and set the same value.",
        component: NativeColorPickerDemo,
        file: "color-picker/native.tsx",
      },
    ],
    styles: "color-picker/native.css",
    composition: `<ColorPicker />`,
    notes: "One part only. This is the one native page that doesn't look like its counterpart: the area and the hue slider are inside the browser's picker, which CSS doesn't reach, and a color input has no alpha.",
  },
})
