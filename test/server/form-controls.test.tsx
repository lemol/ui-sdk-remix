import { describe, expect, test } from "bun:test"
import type { RemixNode } from "remix/component"
import { renderToString } from "remix/component/server"
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "../../src/checkbox.tsx"
import { Field, FieldLabel } from "../../src/field.tsx"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
} from "../../src/number-input.tsx"
import { OTPInput, OTPInputGroup, OTPInputSeparator, OTPInputSlot } from "../../src/otp-input.tsx"
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "../../src/password-input.tsx"
import { Radio, RadioGroup, RadioIndicator } from "../../src/radio.tsx"
import { Rating } from "../../src/rating.tsx"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "../../src/segmented-control.tsx"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "../../src/slider.tsx"
import { Switch } from "../../src/switch.tsx"

const html = (node: RemixNode) => renderToString(node)

/** Every opening tag with this `data-slot`. */
const tags = (markup: string, slot: string) =>
  markup.match(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"[^>]*>`, "g")) ?? []
const tag = (markup: string, slot: string) => tags(markup, slot)[0] ?? ""
const attr = (opening: string, name: string) => opening.match(new RegExp(` ${name}="([^"]*)"`))?.[1]

describe("form controls on the server", () => {
  test("Checkbox renders a checkbox button and a native checkbox", async () => {
    const markup = await html(
      <Checkbox name="tos" defaultChecked>
        <CheckboxIndicator>✓</CheckboxIndicator>
      </Checkbox>,
    )
    expect(tag(markup, "checkbox")).toContain('role="checkbox"')
    expect(tag(markup, "checkbox")).toContain('aria-checked="true"')
    const input = tag(markup, "checkbox-input")
    expect(input).toContain('type="checkbox"')
    expect(input).toContain('name="tos"')
    expect(input).toContain(" checked")
    expect(markup).toContain('data-slot="checkbox-indicator"')
  })

  test("a control in a Field takes its id, label and name", async () => {
    for (const control of [<Checkbox />, <Switch />]) {
      const markup = await html(
        <Field name="agree">
          <FieldLabel>Agree</FieldLabel>
          {control}
        </Field>,
      )
      const label = tag(markup, "field-label")
      const button = markup.match(/<button [^>]*>/)![0]
      expect(attr(button, "id")).toBe(attr(label, "for"))
      expect(attr(button, "aria-labelledby")).toBe(attr(label, "id"))
      expect(markup).toMatch(/<input [^>]*name="agree"/)
    }
  })

  test("CheckboxGroup names its checkboxes and checks its values", async () => {
    const markup = await html(
      <CheckboxGroup name="fruit" defaultValue={["a"]} aria-label="Fruit">
        <Checkbox value="a" />
        <Checkbox value="b" />
      </CheckboxGroup>,
    )
    expect(tag(markup, "checkbox-group")).toContain('role="group"')
    const inputs = tags(markup, "checkbox-input")
    expect(inputs).toHaveLength(2)
    expect(inputs[0]).toContain('name="fruit"')
    expect(inputs[0]).toContain(" checked")
    expect(inputs[1]).not.toContain(" checked")
  })

  test("RadioGroup renders radios with roving tab stops and native radios", async () => {
    const markup = await html(
      <RadioGroup name="size" defaultValue="m" aria-label="Size">
        <Radio value="s">
          <RadioIndicator />
        </Radio>
        <Radio value="m" />
      </RadioGroup>,
    )
    expect(tag(markup, "radio-group")).toContain('role="radiogroup"')
    const radios = tags(markup, "radio")
    expect(radios[0]).toContain('aria-checked="false"')
    expect(radios[0]).toContain('tabindex="-1"')
    expect(radios[1]).toContain('aria-checked="true"')
    expect(radios[1]).toContain('tabindex="0"')
    const inputs = tags(markup, "radio-input")
    expect(inputs[1]).toContain('name="size"')
    expect(inputs[1]).toContain('value="m"')
    expect(inputs[1]).toContain(" checked")
  })

  test("Slider renders range inputs, a value and a hidden input", async () => {
    const markup = await html(
      <Slider defaultValue={30} name="volume">
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
          </SliderTrack>
          <SliderThumb aria-label="Volume" />
        </SliderControl>
        <SliderValue />
      </Slider>,
    )
    const thumb = tag(markup, "slider-thumb-input")
    expect(thumb).toContain('role="slider"')
    expect(thumb).toContain('type="range"')
    expect(thumb).toContain('aria-label="Volume"')
    expect(thumb).toContain('value="30"')
    expect(markup).toMatch(/data-slot="slider-value"[^>]*>30</)
    expect(tag(markup, "slider-input")).toContain('name="volume"')

    const range = await html(
      <Slider defaultValue={[20, 80]}>
        <SliderControl>
          <SliderThumb index={0} aria-label="Min" />
          <SliderThumb index={1} aria-label="Max" />
        </SliderControl>
      </Slider>,
    )
    const thumbs = tags(range, "slider-thumb-input")
    expect(thumbs).toHaveLength(2)
    expect(thumbs[0]).toContain('max="80"')
    expect(thumbs[1]).toContain('min="20"')
  })

  test("NumberInput renders its control, buttons and hidden input", async () => {
    const markup = await html(
      <Field name="qty">
        <FieldLabel>Quantity</FieldLabel>
        <NumberInput defaultValue={3}>
          <NumberInputScrubArea>Qty</NumberInputScrubArea>
          <NumberInputGroup>
            <NumberInputDecrement>-</NumberInputDecrement>
            <NumberInputControl />
            <NumberInputIncrement>+</NumberInputIncrement>
          </NumberInputGroup>
        </NumberInput>
      </Field>,
    )
    const control = tag(markup, "number-input-control")
    expect(control).toContain('inputmode="numeric"')
    expect(control).toContain('value="3"')
    expect(attr(control, "id")).toBe(attr(tag(markup, "field-label"), "for"))
    expect(attr(tag(markup, "number-input-increment"), "aria-controls")).toBe(attr(control, "id"))
    const hidden = tag(markup, "number-input-hidden-input")
    expect(hidden).toContain('name="qty"')
    expect(hidden).toContain('value="3"')
  })

  test("OTPInput renders slots over one input", async () => {
    const markup = await html(
      <OTPInput name="code" aria-label="Code" defaultValue="12">
        <OTPInputGroup>
          <OTPInputSlot index={0} />
          <OTPInputSlot index={1} />
          <OTPInputSlot index={2} />
        </OTPInputGroup>
        <OTPInputSeparator />
        <OTPInputGroup>
          <OTPInputSlot index={3} />
          <OTPInputSlot index={4} />
          <OTPInputSlot index={5} />
        </OTPInputGroup>
      </OTPInput>,
    )
    const control = tag(markup, "otp-input-control")
    expect(control).toContain('aria-label="Code"')
    expect(control).toContain('autocomplete="one-time-code"')
    expect(control).toContain('name="code"')
    expect(control).toContain('value="12"')
    expect(tags(markup, "otp-input-slot")).toHaveLength(6)
    expect(markup).toMatch(/data-slot="otp-input-slot"[^>]*>1</)
  })

  test("PasswordInput renders a password input and a toggle that controls it", async () => {
    const markup = await html(
      <PasswordInput name="pw">
        <PasswordInputControl aria-label="Password" />
        <PasswordInputToggle>Show</PasswordInputToggle>
      </PasswordInput>,
    )
    const control = tag(markup, "password-input-control")
    expect(control).toContain('type="password"')
    expect(control).toContain('name="pw"')
    const toggle = tag(markup, "password-input-toggle")
    expect(toggle).toContain('aria-pressed="false"')
    expect(attr(toggle, "aria-controls")).toBe(attr(control, "id"))
  })

  test("Rating renders a radio and a native radio per value", async () => {
    const markup = await html(<Rating name="stars" defaultValue={2} max={3} aria-label="Stars" />)
    expect(tag(markup, "rating")).toContain('role="radiogroup"')
    expect(tags(markup, "rating-item")).toHaveLength(3)
    const radios = tags(markup, "rating-radio")
    expect(radios.map((radio) => attr(radio, "aria-label"))).toEqual(["1 star", "2 stars", "3 stars"])
    expect(radios[1]).toContain('aria-checked="true"')
    expect(tags(markup, "rating-input")[1]).toContain(" checked")
  })

  test("SegmentedControl renders radio segments and native radios", async () => {
    const markup = await html(
      <SegmentedControl name="view" defaultValue="list" aria-label="View">
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
        <SegmentedControlIndicator />
      </SegmentedControl>,
    )
    expect(tag(markup, "segmented-control")).toContain('role="radiogroup"')
    const items = tags(markup, "segmented-control-item")
    expect(items[0]).toContain('aria-checked="true"')
    expect(items[1]).toContain('aria-checked="false"')
    const inputs = tags(markup, "segmented-control-input")
    expect(inputs[0]).toContain('name="view"')
    expect(inputs[0]).toContain(" checked")
    expect(markup).toContain('data-slot="segmented-control-indicator"')
  })

  test("parts outside their root say so", async () => {
    expect(html(<NumberInputControl />)).rejects.toThrow("NumberInputControl must be used inside <NumberInput>.")
  })
})
