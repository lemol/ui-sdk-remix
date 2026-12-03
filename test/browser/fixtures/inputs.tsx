import { on, type Handle } from "remix/component"
import { Calendar } from "../../../src/calendar.tsx"
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from "../../../src/color-picker.tsx"
import { DateInput } from "../../../src/date-input.tsx"
import { DatePicker } from "../../../src/date-picker.tsx"
import { Field, FieldLabel } from "../../../src/field.tsx"
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
} from "../../../src/file-input.tsx"
import {
  ImageCropper,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
} from "../../../src/image-cropper.ts"
import { TimeInput } from "../../../src/time-input.tsx"
import { TokenInput, TokenInputEditor, TokenInputToken, TokenInputTokenRemove } from "../../../src/token-input.tsx"
import { TriggerMenu, TriggerMenuInput } from "../../../src/trigger-menu.tsx"
import { log, mount } from "./mount.tsx"

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "grace", label: "Grace Hopper" },
]

// A 40×30 PNG, so the cropper has an image to load.
const image = (() => {
  const canvas = document.createElement("canvas")
  canvas.width = 40
  canvas.height = 30
  canvas.getContext("2d")!.fillRect(0, 0, 40, 30)
  return canvas.toDataURL()
})()

function Inputs(handle: Handle) {
  let picked = ""
  return () => (
    <main>
      <form
        data-testid="dates"
        mix={on("submit", (event) => {
          event.preventDefault()
          log(`submit:${new URLSearchParams(new FormData(event.currentTarget) as never).toString()}`)
        })}
      >
        <Field name="birthday">
          <FieldLabel>Birthday</FieldLabel>
          <DateInput locale="en-US" onValueChange={(value) => log(`date:${value}`)} />
        </Field>
        <TimeInput aria-label="Alarm" name="alarm" locale="en-US" defaultValue="07:30" />
        <button type="submit">Submit dates</button>
      </form>

      <section data-testid="calendar">
        <Calendar
          aria-label="Schedule"
          defaultMonth="2024-03"
          today="2024-03-10"
          locale="en-US"
          onValueChange={(value) => log(`calendar:${JSON.stringify(value)}`)}
        />
      </section>

      <section data-testid="date-picker">
        <DatePicker
          aria-label="Due"
          name="due"
          locale="en-US"
          defaultMonth="2024-03"
          today="2024-03-10"
          onValueChange={(value) => {
            picked = JSON.stringify(value)
            handle.update()
          }}
        />
        <output>{picked}</output>
      </section>

      <section data-testid="token-input">
        <TokenInput
          name="message"
          onValueChange={(value) => log(`tokens:${JSON.stringify(value)}`)}
          renderToken={(token) => (
            <TokenInputToken class="chip">
              {token.label}
              <TokenInputTokenRemove aria-label={`Remove ${token.label}`}>×</TokenInputTokenRemove>
            </TokenInputToken>
          )}
        >
          <TokenInputEditor aria-label="Message" />
          <TriggerMenu triggers={[{ char: "@", type: "mention", items: people }]} />
        </TokenInput>
      </section>

      <section data-testid="commands">
        <TriggerMenu
          triggers={[{ char: "/", items: ["bold", "italic"], insert: (item) => `**${String(item.value)}** ` }]}
          onSelect={(item) => log(`command:${String((item as { value: unknown }).value ?? item)}`)}
        >
          <TriggerMenuInput aria-label="Command" />
        </TriggerMenu>
      </section>

      <section data-testid="color">
        <ColorPicker
          defaultValue="#ff0000"
          name="color"
          onValueChange={(value) => log(`color:${value}`)}
        >
          <ColorPickerArea>
            <ColorPickerAreaThumb />
          </ColorPickerArea>
          <ColorPickerSlider channel="hue">
            <ColorPickerSliderThumb />
          </ColorPickerSlider>
          <ColorPickerInput aria-label="Hex" />
          <ColorPickerSwatches>
            <ColorPickerSwatchItem value="#0000ff" />
          </ColorPickerSwatches>
        </ColorPicker>
      </section>

      <section data-testid="files">
        <FileInput name="files" multiple onValueChange={(files) => log(`files:${files.map((file) => file.name).join(",")}`)}>
          <FileInputTrigger>Choose files</FileInputTrigger>
          <FileInputDropzone>Drop files</FileInputDropzone>
          <FileInputList>
            <FileInputItem>
              <FileInputItemRemove>Remove</FileInputItemRemove>
            </FileInputItem>
          </FileInputList>
        </FileInput>
      </section>

      <section data-testid="cropper">
        <ImageCropper src={image} onCropChange={(crop) => log(`crop:${JSON.stringify(crop)}`)}>
          <ImageCropperViewport style="width: 200px; height: 150px">
            <ImageCropperImage alt="Sample" />
            <ImageCropperSelection />
          </ImageCropperViewport>
          <ImageCropperRotate>Rotate</ImageCropperRotate>
        </ImageCropper>
      </section>
    </main>
  )
}

mount(<Inputs />)
