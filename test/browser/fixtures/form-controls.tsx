import { on, type Handle } from "remix/component"
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "../../../src/checkbox.tsx"
import { Field, FieldLabel } from "../../../src/field.tsx"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "../../../src/number-input.tsx"
import { OTPInput, OTPInputGroup, OTPInputSlot } from "../../../src/otp-input.tsx"
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "../../../src/password-input.tsx"
import { Radio, RadioGroup, RadioIndicator } from "../../../src/radio.tsx"
import { Rating } from "../../../src/rating.tsx"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "../../../src/segmented-control.tsx"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "../../../src/slider.tsx"
import { Switch, SwitchThumb } from "../../../src/switch.tsx"
import { log, mount } from "./mount.tsx"

function Uncontrolled() {
  return () => (
    <form
      data-testid="form"
      mix={on("submit", (event) => {
        event.preventDefault()
        log(`submit:${new URLSearchParams(new FormData(event.currentTarget) as never).toString()}`)
      })}
    >
      <Field name="tos">
        <FieldLabel>Accept terms</FieldLabel>
        <Checkbox>
          <CheckboxIndicator>✓</CheckboxIndicator>
        </Checkbox>
      </Field>

      <CheckboxGroup name="fruit" defaultValue={["apple"]} aria-label="Fruit">
        <Checkbox value="apple" aria-label="Apple" />
        <Checkbox value="banana" aria-label="Banana" />
      </CheckboxGroup>

      <RadioGroup name="size" defaultValue="m" aria-label="Size">
        <Radio value="s" aria-label="Small">
          <RadioIndicator />
        </Radio>
        <Radio value="m" aria-label="Medium" />
        <Radio value="l" aria-label="Large" />
      </RadioGroup>

      <Field name="wifi">
        <FieldLabel>Wi-Fi</FieldLabel>
        <Switch>
          <SwitchThumb />
        </Switch>
      </Field>

      <Slider name="volume" defaultValue={30}>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
          </SliderTrack>
          <SliderThumb aria-label="Volume" />
        </SliderControl>
        <SliderValue data-testid="volume-value" />
      </Slider>

      <Field name="qty">
        <FieldLabel>Quantity</FieldLabel>
        <NumberInput defaultValue={3} min={0} max={10}>
          <NumberInputGroup>
            <NumberInputDecrement>-</NumberInputDecrement>
            <NumberInputControl />
            <NumberInputIncrement>+</NumberInputIncrement>
          </NumberInputGroup>
        </NumberInput>
      </Field>

      <OTPInput name="code" aria-label="Code" maxLength={4}>
        <OTPInputGroup>
          <OTPInputSlot index={0} />
          <OTPInputSlot index={1} />
          <OTPInputSlot index={2} />
          <OTPInputSlot index={3} />
        </OTPInputGroup>
      </OTPInput>

      <PasswordInput name="pw">
        <PasswordInputControl aria-label="Password" />
        <PasswordInputToggle>{(state) => (state.visible ? "Hide" : "Show")}</PasswordInputToggle>
      </PasswordInput>

      <Rating name="stars" defaultValue={2} aria-label="Stars" />

      <SegmentedControl name="view" defaultValue="list" aria-label="View">
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
        <SegmentedControlIndicator />
      </SegmentedControl>

      <button type="submit">Submit</button>
    </form>
  )
}

function Controlled(handle: Handle) {
  let size = "s"
  let agreed = false
  let volume = 50
  return () => (
    <section data-testid="controlled">
      <RadioGroup
        aria-label="Controlled size"
        value={size}
        onValueChange={(next) => {
          size = next as string
          handle.update()
        }}
      >
        <Radio value="s" aria-label="Controlled small" />
        <Radio value="l" aria-label="Controlled large" />
      </RadioGroup>
      <Checkbox
        aria-label="Controlled agree"
        checked={agreed}
        onCheckedChange={(next) => {
          agreed = next === true
          handle.update()
        }}
      />
      <Slider
        value={volume}
        onValueChange={(next) => {
          volume = next as number
          handle.update()
        }}
      >
        <SliderControl>
          <SliderThumb aria-label="Controlled volume" />
        </SliderControl>
      </Slider>
      <output data-testid="controlled-state">{`${size} ${agreed} ${volume}`}</output>
      <button
        data-testid="controlled-reset"
        mix={on("click", () => {
          size = "s"
          agreed = false
          volume = 0
          handle.update()
        })}
      >
        Reset
      </button>
    </section>
  )
}

mount(
  <main>
    <Uncontrolled />
    <Controlled />
  </main>,
)
