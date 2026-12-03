import { describe, expect, test } from "bun:test"
import type { RemixNode } from "remix/component"
import { renderToString } from "remix/component/server"
import { Calendar, CalendarGrid, CalendarMonthSelect, CalendarYearSelect } from "../../src/calendar.tsx"
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from "../../src/color-picker.tsx"
import { DateInput } from "../../src/date-input.tsx"
import { DatePicker, DatePickerHint, DatePickerInput, DatePickerTrigger } from "../../src/date-picker.tsx"
import { Field, FieldLabel } from "../../src/field.tsx"
import { FileInput, FileInputDropzone, FileInputList, FileInputTrigger } from "../../src/file-input.tsx"
import {
  ImageCropper,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
} from "../../src/image-cropper.ts"
import { TimeInput } from "../../src/time-input.tsx"
import { TokenInput, TokenInputEditor } from "../../src/token-input.tsx"
import { TriggerMenu, TriggerMenuInput } from "../../src/trigger-menu.tsx"

const html = (node: RemixNode) => renderToString(node)

/** The opening tag of the first element with this `data-slot`. */
const tag = (markup: string, slot: string) =>
  markup.match(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? ""

describe("server rendering of date, time and calendar inputs", () => {
  test("DateInput renders a group of segments and the hidden value", async () => {
    const markup = await html(<DateInput aria-label="Date" name="day" defaultValue="2024-03-15" locale="en-US" />)
    expect(tag(markup, "date-input")).toContain('role="group"')
    expect(markup).toMatch(/aria-label="month"[^>]*aria-valuenow="3"/)
    expect(markup).toContain('value="15"')
    expect(markup).toMatch(/data-slot="date-input-segment" aria-hidden="true" data-type="literal">\//)
    expect(tag(markup, "date-input-hidden-input")).toContain('value="2024-03-15"')
    expect(tag(markup, "date-input-hidden-input")).toContain('name="day"')
  })

  test("TimeInput joins its Field: name, id and label", async () => {
    const markup = await html(
      <Field name="alarm">
        <FieldLabel>Alarm</FieldLabel>
        <TimeInput locale="en-US" defaultValue="07:30" />
      </Field>,
    )
    const root = tag(markup, "time-input")
    const labelId = tag(markup, "field-label").match(/id="([^"]+)"/)?.[1]
    expect(root).toContain(`aria-labelledby="${labelId}"`)
    expect(markup).toMatch(/aria-label="hour"[^>]*value="07"|value="07"[^>]*aria-label="hour"/)
    expect(tag(markup, "time-input-hidden-input")).toContain('name="alarm"')
    expect(tag(markup, "time-input-hidden-input")).toContain('value="07:30"')
  })

  test("Calendar renders its month, weekdays and selected day", async () => {
    const markup = await html(
      <Calendar defaultValue="2024-03-15" defaultMonth="2024-03" today="2024-03-10" locale="en-US" />,
    )
    expect(markup).toContain(">March 2024</h2>")
    expect(tag(markup, "calendar-grid")).toContain('role="grid"')
    expect(markup.match(/data-slot="calendar-weekday"/g)?.length).toBe(7)
    expect(markup).toMatch(/aria-label="Friday, March 15, 2024" aria-selected="true"/)
    expect(markup).toMatch(/aria-label="Sunday, March 10, 2024"[^>]*data-today/)
    expect(tag(markup, "calendar-previous")).toContain('aria-label="Previous month"')
  })

  test("Calendar's month and year selects mark the shown month", async () => {
    const markup = await html(
      <Calendar defaultMonth="2024-03" locale="en-US">
        <CalendarMonthSelect />
        <CalendarYearSelect />
        <CalendarGrid />
      </Calendar>,
    )
    expect(markup).toContain('<option value="3" selected>March</option>')
    expect(markup).toMatch(/<option value="2024" selected>2024<\/option>/)
  })

  test("DatePicker renders its input, trigger and hidden value, closed", async () => {
    const markup = await html(
      <DatePicker defaultValue="2024-03-15" locale="en-US" name="due">
        <DatePickerInput aria-label="Due" />
        <DatePickerTrigger />
        <DatePickerHint />
      </DatePicker>,
    )
    expect(tag(markup, "date-picker-input")).toContain('value="03/15/2024"')
    expect(tag(markup, "date-picker-trigger")).toContain('aria-expanded="false"')
    expect(tag(markup, "date-picker-hint")).toBeTruthy()
    expect(markup).toContain(">MM/DD/YYYY</span>")
    expect(tag(markup, "date-picker-hidden-input")).toContain('value="2024-03-15"')
    expect(markup).not.toContain('data-slot="calendar-grid"')
  })

  test("an open DatePicker renders its calendar", async () => {
    const markup = await html(<DatePicker defaultOpen defaultMonth="2024-03" locale="en-US" aria-label="Due" />)
    expect(markup).toContain('data-slot="date-picker-content"')
    expect(markup).toContain(">March 2024</h2>")
    expect(markup).toContain('aria-label="Friday, March 15, 2024"')
  })
})

describe("server rendering of text, color, file and image inputs", () => {
  test("TokenInput renders its tokens as static HTML and its form text", async () => {
    const markup = await html(
      <TokenInput name="message" defaultValue={["Hi ", { type: "mention", value: "ada", label: "Ada" }]}>
        <TokenInputEditor aria-label="Message" placeholder="Write" />
      </TokenInput>,
    )
    const editor = tag(markup, "token-input-editor")
    expect(editor).toContain('role="textbox"')
    expect(editor).toContain('contenteditable="true"')
    expect(editor).toContain('aria-placeholder="Write"')
    expect(markup).toContain('data-slot="token-input-host"')
    expect(markup).toContain("<span>Ada</span>")
    expect(markup).toMatch(/<textarea [^>]*name="message"[^>]*>Hi \[@Ada\]\(mention:ada\)<\/textarea>/)
  })

  test("TriggerMenu renders its input, closed", async () => {
    const markup = await html(
      <TriggerMenu triggers={[{ char: "@", items: ["ada"] }]}>
        <TriggerMenuInput aria-label="Message" />
      </TriggerMenu>,
    )
    expect(tag(markup, "trigger-menu-input")).toContain('aria-haspopup="listbox"')
    expect(markup).not.toContain('role="option"')
  })

  test("ColorPicker renders its parts from its value", async () => {
    const markup = await html(
      <ColorPicker defaultValue="#ff0000" name="color">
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
      </ColorPicker>,
    )
    expect(tag(markup, "color-picker-input")).toContain('value="#ff0000"')
    expect(tag(markup, "color-picker-slider-thumb")).toContain('aria-valuenow="0"')
    expect(tag(markup, "color-picker-swatch-item")).toContain('role="option"')
    expect(tag(markup, "color-picker-hidden-input")).toContain('name="color"')
  })

  test("FileInput renders a trigger, a dropzone and a hidden file input", async () => {
    const markup = await html(
      <FileInput name="files" multiple accept="image/*">
        <FileInputTrigger>Choose</FileInputTrigger>
        <FileInputDropzone>Drop</FileInputDropzone>
        <FileInputList>{null}</FileInputList>
      </FileInput>,
    )
    expect(tag(markup, "file-input-trigger")).toContain('type="button"')
    expect(tag(markup, "file-input-list")).toContain('role="list"')
    const input = tag(markup, "file-input-input")
    expect(input).toContain('type="file"')
    expect(input).toContain("multiple")
    expect(input).toContain('accept="image/*"')
    expect(input).toContain('name="files"')
  })

  test("a FileInputTrigger outside its FileInput, without a controller, says so", async () => {
    expect(html(<FileInputTrigger>Choose</FileInputTrigger>)).rejects.toThrow("must be used inside <FileInput>")
  })

  test("ImageCropper renders its image and stays busy until it loads", async () => {
    const markup = await html(
      <ImageCropper src="/photo.png">
        <ImageCropperViewport>
          <ImageCropperImage alt="Photo" />
          <ImageCropperSelection />
        </ImageCropperViewport>
        <ImageCropperRotate>Rotate</ImageCropperRotate>
      </ImageCropper>,
    )
    expect(tag(markup, "image-cropper")).toContain('aria-busy="true"')
    expect(tag(markup, "image-cropper-image")).toContain('src="/photo.png"')
    expect(tag(markup, "image-cropper-rotate")).toContain("disabled")
  })
})
