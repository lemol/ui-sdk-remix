import { on, type Handle } from "remix/component"
import { Button, button } from "../../../src/native/button.ts"
import { Checkbox, checkbox, createCheckboxController } from "../../../src/native/checkbox.ts"
import { Input, Textarea, input } from "../../../src/native/input.ts"
import { RadioGroup, radioGroup } from "../../../src/native/radio.ts"
import { Select, select } from "../../../src/native/select.ts"
import { Slider } from "../../../src/native/slider.ts"
import { Switch, switchControl } from "../../../src/native/switch.ts"
import { log, mount } from "./mount.tsx"

const terms = createCheckboxController()

/** Every control from mixins, inside one form, reporting changes as events. */
function MixinControls(handle: Handle) {
  let locked = false
  return () => (
    <form
      mix={[
        checkbox.onValueChange((event) => {
          if (locked) {
            event.preventDefault()
            return
          }
          log(`checkbox:${String(event.value)}:${event.reason}:${event.source}:${event.cause?.type}`)
        }),
        switchControl.onValueChange((event) => log(`switch:${String(event.value)}:${event.reason}`)),
        input.onValueChange((event) => {
          if (locked) {
            event.preventDefault()
            return
          }
          log(`input:${String(event.value)}:${event.reason}:${event.cause?.type}`)
        }),
        select.onValueChange((event) => log(`select:${String(event.value)}:${event.reason}`)),
        radioGroup.onValueChange((event) => log(`radio:${String(event.value)}:${event.reason}:${event.source}`)),
      ]}
    >
      <label>
        <checkbox.Context controller={terms}>
          <input mix={checkbox.root()} name="terms" />
        </checkbox.Context>
        Terms
      </label>
      <label>
        <switchControl.Context defaultValue={true}>
          <input mix={switchControl.root()} name="alerts" />
        </switchControl.Context>
        Alerts
      </label>
      <input.Context defaultValue="Ada">
        <input aria-label="Name" mix={input.root()} name="name" />
      </input.Context>
      <select.Context>
        <select aria-label="Plan" mix={select.root()} name="plan">
          <option value="free">Free</option>
          <option value="pro" selected>
            Pro
          </option>
          <option value="team">Team</option>
        </select>
      </select.Context>
      <radioGroup.Context>
        <fieldset mix={radioGroup.root()}>
          <legend>Size</legend>
          {["s", "m", "l"].map((size) => (
            <label key={size}>
              <input type="radio" name="size" value={size} defaultChecked={size === "m"} />
              Size {size}
            </label>
          ))}
        </fieldset>
      </radioGroup.Context>
      <button type="reset">Reset form</button>
      <button
        type="button"
        mix={on("click", () => {
          locked = !locked
          void handle.update()
        })}
      >
        {locked ? "Unlock controls" : "Lock controls"}
      </button>
      <button type="button" mix={on("click", () => void terms.setValue("indeterminate"))}>
        Make indeterminate
      </button>
    </form>
  )
}

/** Component parts, controlled by the app. */
function ControlledControls(handle: Handle) {
  let checked = false
  let text = "one"
  let volume = 30
  let follow = true
  let runs = 0
  let release: (() => void) | undefined
  return () => (
    <section>
      <label>
        <Checkbox
          value={checked}
          onValueChange={(next) => {
            log(`controlled-checkbox:${String(next)}`)
            if (follow) {
              checked = next === true
              void handle.update()
            }
          }}
        />
        Controlled box
      </label>
      <Switch aria-label="Controlled switch" />
      <Input
        aria-label="Controlled text"
        value={text}
        onValueChange={(next) => {
          if (follow) {
            text = next.toUpperCase()
            void handle.update()
          }
        }}
      />
      <Textarea aria-label="Notes" defaultValue="first" />
      <Select aria-label="Controlled plan" value="b">
        <option value="a">A</option>
        <option value="b">B</option>
      </Select>
      <RadioGroup value="x">
        <label>
          <input type="radio" name="letter" value="x" /> Letter x
        </label>
        <label>
          <input type="radio" name="letter" value="y" /> Letter y
        </label>
      </RadioGroup>
      <Slider
        aria-label="Volume"
        min="0"
        max="100"
        step="10"
        value={volume}
        onValueChange={(next, details) => {
          log(`slider:${next}:${details.reason}`)
          volume = next
          void handle.update()
        }}
      />
      <output data-testid="volume">{String(volume)}</output>
      <button
        mix={on("click", () => {
          follow = false
          void handle.update()
        })}
      >
        Stop following controls
      </button>
      <Button
        action={() => {
          runs += 1
          log(`action:${runs}`)
          return new Promise<void>((resolve) => (release = resolve))
        }}
        onPendingChange={(pending) => log(`pending:${pending}`)}
      >
        Save changes
      </Button>
      <button mix={on("click", () => release?.())}>Finish saving</button>
      <button.Context action={() => log("action:sync")}>
        <button mix={button.root()}>Ping</button>
      </button.Context>
    </section>
  )
}

/** A controlled input in a form, whose app doesn't follow the form's reset. */
function HeldInput(handle: Handle) {
  let held = "a"
  return () => (
    <form>
      <Input
        aria-label="Held text"
        value={held}
        onValueChange={(next, details) => {
          log(`held:${next}:${details.reason}`)
          if (details.reason !== "reset") {
            held = next
            void handle.update()
          }
        }}
      />
      <button type="reset">Reset held</button>
    </form>
  )
}

mount(
  <main>
    <MixinControls />
    <ControlledControls />
    <HeldInput />
  </main>,
)
